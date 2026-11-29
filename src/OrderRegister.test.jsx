import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes.jsx';

const ORDER = { id: 'o1', name: 'Paczka', description: '<b>Opis</b>' };

function mockFetch({ order = () => Response.json(ORDER), registration = () => Response.json({ id: 'r1' }) } = {}) {
  const fn = vi.fn(async (url, init) => {
    if (init?.method === 'POST') return registration(url, init);
    return order(url, init);
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

async function fillAndSubmit(user) {
  await screen.findByRole('button', { name: 'Zarejestruj się' });
  await user.type(screen.getByLabelText('Nazwa (opcjonalnie)'), 'Jan');
  await user.type(screen.getByLabelText('E-mail'), 'jan@example.com');
  await user.click(screen.getByRole('button', { name: 'Zarejestruj się' }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('ekran rejestracji', () => {
  it('pokazuje nazwę i opis zamówienia', async () => {
    mockFetch();
    renderAt('/order-register/o1');
    expect(await screen.findByRole('heading', { level: 1, name: 'Paczka' })).toBeInTheDocument();
    expect(screen.getByText('Opis', { selector: 'b' })).toBeInTheDocument();
  });

  it('brak nazwy zamówienia → tytuł domyślny', async () => {
    mockFetch({ order: () => Response.json({ id: 'o1', name: null, description: '' }) });
    renderAt('/order-register/o1');
    // fallback ładowania ma ten sam tytuł, więc najpierw czekamy na formularz
    await screen.findByRole('button', { name: 'Zarejestruj się' });
    expect(screen.getByRole('heading', { level: 1, name: 'Rejestracja do zamówienia' })).toBeInTheDocument();
  });

  it('brak opisu nie psuje strony', async () => {
    mockFetch({ order: () => Response.json({ ...ORDER, description: null }) });
    renderAt('/order-register/o1');
    expect(await screen.findByRole('heading', { level: 1, name: 'Paczka' })).toBeInTheDocument();
  });

  describe('błędy pobrania', () => {
    it('zamówienie 404 → nie istnieje', async () => {
      mockFetch({ order: () => new Response('', { status: 404 }) });
      renderAt('/order-register/o1');
      expect(await screen.findByText('Wskazane zamówienie nie istnieje')).toBeInTheDocument();
    });

    it('nieistniejące zamówienie (200, id null)', async () => {
      mockFetch({ order: () => Response.json({ id: null, name: null, description: null }) });
      renderAt('/order-register/o1');
      expect(await screen.findByText('Wskazane zamówienie nie istnieje')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Zarejestruj się' })).not.toBeInTheDocument();
    });

    it('niepoprawne id (400)', async () => {
      mockFetch({ order: () => new Response('', { status: 400 }) });
      renderAt('/order-register/xyz');
      expect(await screen.findByText('Wskazane zamówienie nie istnieje')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Zarejestruj się' })).not.toBeInTheDocument();
    });

    it('błąd sieci przy pobraniu', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
      renderAt('/order-register/o1');
      expect(
        await screen.findByText('Nie udało się pobrać zamówienia. Sprawdź połączenie i odśwież stronę.'),
      ).toBeInTheDocument();
    });
  });

  it('rejestracja przechodzi na stronę sukcesu', async () => {
    const fetchMock = mockFetch();
    const router = renderAt('/order-register/o1');
    await fillAndSubmit(userEvent.setup());
    await waitFor(() => expect(router.state.location.pathname).toBe('/order-register-success/r1'));
    expect(router.state.location.search).toBe('?theme=default');
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    const body = JSON.parse(post[1].body);
    expect(body).toMatchObject({ orderId: 'o1', name: 'Jan', email: 'jan@example.com' });
    expect(body.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it('ładowanie zamówienia pokazuje komunikat', async () => {
    mockFetch({ order: () => new Promise(() => {}) });
    renderAt('/order-register/o1');
    expect(await screen.findByText('Ładowanie zamówienia…')).toBeInTheDocument();
    expect(screen.getByText('Pigi')).toBeInTheDocument();
  });

  it('rejestracja 400 → komunikat, dane zostają', async () => {
    const fetchMock = mockFetch({ registration: () => new Response('', { status: 400 }) });
    renderAt('/order-register/o1');
    await fillAndSubmit(userEvent.setup());
    expect(await screen.findByText('Wprowadzono niepoprawne dane')).toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method !== 'POST')).toHaveLength(1);
    expect(screen.getByLabelText('Nazwa (opcjonalnie)')).toHaveValue('Jan');
    expect(screen.getByLabelText('E-mail')).toHaveValue('jan@example.com');
  });

  it('rejestracja 404 → zamówienie już nie istnieje', async () => {
    mockFetch({ registration: () => new Response('', { status: 404 }) });
    renderAt('/order-register/o1');
    await fillAndSubmit(userEvent.setup());
    expect(await screen.findByText('Wskazane zamówienie już nie istnieje')).toBeInTheDocument();
    expect(screen.getByLabelText('Nazwa (opcjonalnie)')).toHaveValue('Jan');
    expect(screen.getByLabelText('E-mail')).toHaveValue('jan@example.com');
  });

  it('rejestracja: odpowiedź bez id → błąd zapisu', async () => {
    mockFetch({ registration: () => Response.json(null) });
    renderAt('/order-register/o1');
    await fillAndSubmit(userEvent.setup());
    expect(await screen.findByText('Błąd zapisu, spróbuj ponownie')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveValue('jan@example.com');
  });

  it('rejestracja: błąd sieci', async () => {
    mockFetch({ registration: () => { throw new TypeError('Failed to fetch'); } });
    renderAt('/order-register/o1');
    await fillAndSubmit(userEvent.setup());
    expect(await screen.findByText('Błąd zapisu, spróbuj ponownie')).toBeInTheDocument();
  });

  it('przycisk zablokowany w trakcie wysyłania', async () => {
    mockFetch({ registration: () => new Promise(() => {}) });
    renderAt('/order-register/o1');
    await fillAndSubmit(userEvent.setup());
    const button = await screen.findByRole('button', { name: 'Rejestruję…' });
    expect(button).toBeDisabled();
  });

  describe('motyw', () => {
    const themeOf = () => document.querySelector('.page').getAttribute('data-theme');

    it('motyw z zamówienia', async () => {
      mockFetch({ order: () => Response.json({ id: 'o1', name: 'Paczka', description: '', theme: 'christmas' }) });
      renderAt('/order-register/o1');
      await screen.findByRole('heading', { level: 1, name: 'Paczka' });
      expect(themeOf()).toBe('christmas');
    });

    it('nieznany motyw → default', async () => {
      mockFetch({ order: () => Response.json({ id: 'o1', name: 'Paczka', description: '', theme: 'Christmas' }) });
      renderAt('/order-register/o1');
      await screen.findByRole('heading', { level: 1, name: 'Paczka' });
      expect(themeOf()).toBe('default');
    });

    it('podgląd ?theme= w dev', async () => {
      mockFetch();
      renderAt('/order-register/o1?theme=easter');
      await screen.findByRole('heading', { level: 1, name: 'Paczka' });
      expect(themeOf()).toBe('easter');
    });

    it('podgląd ?theme= z nieznanym kluczem zostawia motyw zamówienia', async () => {
      mockFetch({ order: () => Response.json({ id: 'o1', name: 'Paczka', description: '', theme: 'christmas' }) });
      renderAt('/order-register/o1?theme=bogus');
      await screen.findByRole('heading', { level: 1, name: 'Paczka' });
      expect(themeOf()).toBe('christmas');
    });

    it('podgląd ?theme= ignorowany poza dev', async () => {
      vi.stubEnv('DEV', false);
      mockFetch();
      renderAt('/order-register/o1?theme=easter');
      await screen.findByRole('heading', { level: 1, name: 'Paczka' });
      expect(themeOf()).toBe('default');
    });

    it('sukces przekazuje motyw', async () => {
      const fetchMock = mockFetch({
        order: () => Response.json({ ...ORDER, theme: 'easter' }),
      });
      const router = renderAt('/order-register/o1');
      await fillAndSubmit(userEvent.setup());
      await waitFor(() => expect(router.state.location.pathname).toBe('/order-register-success/r1'));
      expect(router.state.location.search).toBe('?theme=easter');
      const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
      expect(JSON.parse(post[1].body)).not.toHaveProperty('theme');
    });
  });
});
