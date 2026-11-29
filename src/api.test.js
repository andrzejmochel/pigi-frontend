import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getOrder, registerOrder } from './api.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api', () => {
  it('getOrder zwraca zamówienie', async () => {
    const order = { id: 'o1', name: 'N', description: 'D' };
    const fetchMock = vi.fn(async () => Response.json(order));
    vi.stubGlobal('fetch', fetchMock);
    await expect(getOrder('o1')).resolves.toEqual(order);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/order\/o1$/);
  });

  it('getOrder koduje id w URL', async () => {
    const fetchMock = vi.fn(async () => Response.json({}));
    vi.stubGlobal('fetch', fetchMock);
    await getOrder('a/../b?x=1');
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/order\/a%2F\.\.%2Fb%3Fx%3D1$/);
  });

  it('odpowiedź 2xx z niepoprawnym JSON → ApiError(0)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('not json', { status: 200 })));
    const err = await getOrder('x').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
    expect(err.cause).toBeDefined();
  });

  it('getOrder: status błędu → ApiError ze statusem', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 400 })));
    const err = await getOrder('x').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
  });

  it('getOrder: błąd sieci → ApiError(0)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    const err = await getOrder('x').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
  });

  it('registerOrder wysyła POST z JSON', async () => {
    const request = { id: 'r1', orderId: 'o1', name: 'Jan', email: 'a@b.pl' };
    const fetchMock = vi.fn(async () => Response.json(request));
    vi.stubGlobal('fetch', fetchMock);
    await expect(registerOrder(request)).resolves.toEqual(request);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/registration$/);
    expect(init.method).toBe('POST');
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual(request);
  });

  it('registerOrder: 400 → ApiError(400)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 400 })));
    const err = await registerOrder({}).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
  });
});
