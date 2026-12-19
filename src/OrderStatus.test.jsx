import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes.jsx';

const STATUS = {
  orderId: 'o1',
  orderName: 'Zamówienie świąteczne',
  theme: 'default',
  registrationName: 'Jan',
  formLink: 'https://forms.example.com/x',
  hasOrder: true,
  lastEntryTime: '2026-12-01T10:05:00Z', // 11:05 w Warszawie
  packages: [
    {
      name: 'Paczka A',
      orderTime: '2026-12-01T10:05:00Z',
      parts: [
        { code: 'M1', name: 'Mąka', unit: 'kg', quantity: 2, price: 3.25, cost: 6.5, unknown: false },
        { code: 'J1', name: 'Jajka', unit: 'szt', quantity: 1, price: 6, cost: 6, unknown: false },
      ],
      packageCost: 12.5,
    },
    {
      name: 'Paczka B',
      orderTime: '2026-12-01T10:05:00Z',
      parts: [{ code: 'S1', name: 'Sól', unit: 'kg', quantity: 1.5, price: 2, cost: 3, unknown: false }],
      packageCost: 3,
    },
  ],
  productsCost: 15.5,
  hasUnknownProducts: false,
};

function mockFetch(...responses) {
  const queue = [...responses];
  const fn = vi.fn(async () => {
    const next = queue.length > 1 ? queue.shift() : queue[0];
    return next();
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

const ok = (body) => () => Response.json(body);
const fail = (status) => () => new Response('', { status });

function renderAt(path = '/order-status/r1') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('strona statusu zamówienia', () => {
  it('paczki z cenami', async () => {
    const fetchFn = mockFetch(ok(STATUS));
    renderAt();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Twoje zamówienie: Zamówienie świąteczne' }),
    ).toBeInTheDocument();
    expect(fetchFn.mock.calls[0][0]).toMatch(/\/order\/registrations\/r1\/status$/);
    expect(screen.getByText('Otrzymaliśmy Twoje zamówienie')).toBeInTheDocument();
    expect(screen.getByText('Ostatni wpis: 01.12.2026 11:05')).toBeInTheDocument();
    expect(screen.getByText(/Jan/)).toBeInTheDocument();

    const a = screen.getByRole('region', { name: 'Paczka A' });
    expect(within(a).getByText('Mąka')).toBeInTheDocument();
    expect(within(a).getByText('2 kg')).toBeInTheDocument();
    expect(within(a).getByText('1 szt')).toBeInTheDocument();
    expect(within(a).getByText('3,25 zł')).toBeInTheDocument();
    expect(within(a).getAllByText('6,50 zł').length).toBeGreaterThan(0);
    expect(within(a).getByText('12,50 zł')).toBeInTheDocument();
    const b = screen.getByRole('region', { name: 'Paczka B' });
    expect(within(b).getByText('1,5 kg')).toBeInTheDocument();
    expect(screen.getByText('15,50 zł')).toBeInTheDocument();
    expect(
      screen.getByText('Ceny planowe – koszt rzeczywisty podamy po realizacji zamówienia.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/nie występuje w cenniku/)).not.toBeInTheDocument();
  });

  it('brak zamówienia – link do formularza', async () => {
    mockFetch(ok({ ...STATUS, hasOrder: false, lastEntryTime: null, packages: [], productsCost: 0 }));
    renderAt();
    expect(await screen.findByText('Nie widzimy jeszcze Twojego zamówienia.')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Złóż zamówienie w formularzu' });
    expect(link).toHaveAttribute('href', STATUS.formLink);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByText('Otrzymaliśmy Twoje zamówienie')).not.toBeInTheDocument();
  });

  it('nieznany produkt – dopisek', async () => {
    const pkg = {
      name: 'Paczka X',
      orderTime: null,
      parts: [{ code: 'Z', name: 'Dziwactwo', unit: null, quantity: 1, price: null, cost: null, unknown: true }],
      packageCost: 0,
    };
    mockFetch(ok({ ...STATUS, packages: [pkg], productsCost: 0, hasUnknownProducts: true }));
    renderAt();
    expect(
      await screen.findByText('Część produktów nie występuje w cenniku – suma może być niepełna.'),
    ).toBeInTheDocument();
    const row = screen.getByText('Dziwactwo').closest('tr');
    const cells = within(row).getAllByRole('cell');
    expect(cells[1].textContent).toBe('1');
    expect(row.textContent).not.toMatch(/null|undefined/);
  });

  it('kwoty jak w mailach: separator tysięcy i spacje nierozdzielające', async () => {
    const pkg = {
      name: 'Paczka D',
      orderTime: null,
      parts: [{ code: 'D', name: 'Duża', unit: 'kg', quantity: 1, price: 1234.5, cost: 1234.5, unknown: false }],
      packageCost: 1234.5,
    };
    mockFetch(ok({ ...STATUS, packages: [pkg], productsCost: 12345.67 }));
    renderAt();
    const region = await screen.findByRole('region', { name: 'Paczka D' });
    const cells = within(region).getAllByText('1 234,50 zł');
    expect(cells).toHaveLength(3);
    expect(cells[0].textContent).toBe('1\u00a0234,50\u00a0zł');
    expect(screen.getByText('12 345,67 zł').textContent).toBe('12\u00a0345,67\u00a0zł');
  });

  it.each([
    ['brak nazwy', undefined],
    ['null', null],
    ['pusta nazwa', ''],
    ['same spacje', '  '],
  ])('tytuł bez nazwy zamówienia (%s) – bez dwukropka', async (_, orderName) => {
    mockFetch(ok({ ...STATUS, orderName }));
    renderAt();
    await screen.findByText('Otrzymaliśmy Twoje zamówienie');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Twoje zamówienie');
  });

  it('404 – nie znaleziono', async () => {
    mockFetch(fail(404));
    renderAt();
    expect(await screen.findByText('Nie znaleziono rejestracji.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Spróbuj ponownie' })).not.toBeInTheDocument();
  });

  it('spróbuj ponownie', async () => {
    const fetchFn = mockFetch(fail(503), ok(STATUS));
    const user = userEvent.setup();
    renderAt();
    expect(
      await screen.findByText('Nie udało się sprawdzić zamówienia – spróbuj za chwilę.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Spróbuj ponownie' }));
    expect(await screen.findByRole('region', { name: 'Paczka A' })).toBeInTheDocument();
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('motyw z odpowiedzi', async () => {
    mockFetch(ok({ ...STATUS, theme: 'christmas' }));
    const { container } = (renderAt(), { container: document.body });
    await screen.findByRole('region', { name: 'Paczka A' });
    expect(container.querySelector('[data-theme="christmas"]')).not.toBeNull();
  });

  it('ładowanie', async () => {
    mockFetch(() => new Promise(() => {}));
    renderAt();
    expect(await screen.findByText('Ładowanie zamówienia…')).toBeInTheDocument();
  });
});

describe('rozliczenie po wpisaniu kosztów', () => {
  const pkgCost = (name, productsCost, transportCost, bagsCost, total) => ({
    name, productsCost, transportCost, bagsCost, total, parts: [{ name: 'Szynka', quantity: 1.5, unit: 'kg' }],
  });
  const SETTLEMENT = {
    packages: [pkgCost('Paczka A', 100, 7.5, 2, 109.5), pkgCost('Paczka B', 50.5, 2.5, 2, 55)],
    productsCost: 150.5,
    transportCost: 10,
    bagsCost: 4,
    total: 164.5,
  };

  it('każda paczka raz: zawartość i jej własny koszt, bez sum planowych', async () => {
    mockFetch(ok({ ...STATUS, settlement: SETTLEMENT }));
    renderAt();
    const a = await screen.findByRole('region', { name: 'Paczka A' });
    expect(within(a).getByRole('listitem')).toHaveTextContent('Szynka1,5 kg');
    expect(within(a).getAllByRole('cell').map((c) => c.textContent.replace(/\u00a0/g, ' '))).toEqual([
      '100,00 zł', '7,50 zł', '2,00 zł', '109,50 zł',
    ]);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Paczka A', 'Paczka B']);
    expect(screen.getByText('Do zapłaty').parentElement).toHaveTextContent('164,50 zł');
    expect(screen.queryByText('Razem w paczce')).not.toBeInTheDocument();
    expect(screen.queryByText('Suma produktów')).not.toBeInTheDocument();
    expect(screen.queryByText(/Ceny planowe/)).not.toBeInTheDocument();
  });

  it('paczka bez kosztu: pozostałe mają swój koszt, bez kwoty do zapłaty', async () => {
    mockFetch(ok({
      ...STATUS,
      settlement: { ...SETTLEMENT, packages: [SETTLEMENT.packages[0], pkgCost('Paczka B', null, 2.5, 2, null)], total: null },
    }));
    renderAt();
    const a = await screen.findByRole('region', { name: 'Paczka A' });
    expect(within(a).getByText('109,50 zł')).toBeInTheDocument();
    const b = screen.getByRole('region', { name: 'Paczka B' });
    expect(within(b).getByText('Koszt tej paczki nie jest jeszcze podany.')).toBeInTheDocument();
    expect(screen.queryByText('Do zapłaty')).not.toBeInTheDocument();
  });

  it('koszt tylko dla całości: podsumowanie i zamówienie z cenami planowymi', async () => {
    mockFetch(ok({ ...STATUS, settlement: { ...SETTLEMENT, packages: [] } }));
    renderAt();
    const table = await screen.findByRole('table', { name: 'Rozliczenie całego zamówienia' });
    expect(within(table).getByText('150,50 zł')).toBeInTheDocument();
    expect(screen.getByText('Do zapłaty').parentElement).toHaveTextContent('164,50 zł');
    expect(screen.getByText(/Ceny planowe z zamówienia/)).toBeInTheDocument();
  });

  it('bez kosztów rzeczywistych nie ma rozliczenia', async () => {
    mockFetch(ok({ ...STATUS, settlement: null }));
    renderAt();
    expect(await screen.findByText(/koszt rzeczywisty podamy po realizacji/)).toBeInTheDocument();
    expect(screen.queryByText('Do zapłaty')).not.toBeInTheDocument();
  });
});
