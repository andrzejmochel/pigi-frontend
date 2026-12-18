import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes.jsx';

const WAITING = { orderName: 'Święta', theme: 'christmas', confirmedAt: null };
const CONFIRMED = { ...WAITING, confirmedAt: '2026-12-18T10:00:00Z' };
const DONE = 'Dziękujemy, otrzymanie informacji jest potwierdzone.';

const ok = (body) => Response.json(body);
const fail = (status) => new Response('', { status });

function open(...responses) {
  const fetchFn = vi.fn(async () => responses.shift());
  vi.stubGlobal('fetch', fetchFn);
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/mail-confirm/t1'] })} />);
  return fetchFn;
}
const methods = (fetchFn) => fetchFn.mock.calls.map(([, init]) => init?.method ?? 'GET');
const button = () => screen.findByRole('button', { name: 'Potwierdzam otrzymanie' });

afterEach(() => vi.unstubAllGlobals());

describe('potwierdzenie otrzymania maila', () => {
  it('otwarcie strony nie potwierdza, przycisk wysyła POST', async () => {
    const fetchFn = open(ok(WAITING), ok(CONFIRMED));
    const confirm = await button();
    expect(screen.getByText(/„Święta”/)).toBeInTheDocument();
    expect(document.querySelector('[data-theme="christmas"]')).not.toBeNull();
    expect(methods(fetchFn)).toEqual(['GET']);

    await userEvent.click(confirm);

    expect(await screen.findByText(DONE)).toBeInTheDocument();
    expect(methods(fetchFn)).toEqual(['GET', 'POST']);
    expect(fetchFn.mock.calls[1][0]).toMatch(/\/order\/confirmations\/t1$/);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('już potwierdzone – bez przycisku', async () => {
    open(ok(CONFIRMED));
    expect(await screen.findByText(DONE)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('błąd zapisu – komunikat i można spróbować ponownie', async () => {
    open(ok(WAITING), fail(500), ok(CONFIRMED));
    await userEvent.click(await button());
    expect(await screen.findByRole('alert')).toHaveTextContent('Nie udało się zapisać potwierdzenia');
    await userEvent.click(await button());
    expect(await screen.findByText(DONE)).toBeInTheDocument();
  });

  it.each([404, 400])('zły link (%s)', async (status) => {
    open(fail(status));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ten link jest nieprawidłowy');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('błąd serwera przy otwarciu – spróbuj ponownie', async () => {
    open(fail(503), ok(WAITING));
    await userEvent.click(await screen.findByRole('button', { name: 'Spróbuj ponownie' }));
    expect(await button()).toBeInTheDocument();
  });
});
