import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVexaClient, VexaValidationError, DEFAULT_TENANT_CONTEXT } from './index';

describe('Vexa SDK (mock mode)', () => {
  it('initializes in mock mode when baseUrl is empty', () => {
    const client = createVexaClient({ baseUrl: '' });
    expect(client.mode).toBe('mock');
  });

  it('lists and creates users with standard pagination contract', async () => {
    const client = createVexaClient({
      baseUrl: '',
      getTenant: () => DEFAULT_TENANT_CONTEXT
    });

    const initial = await client.users.list({ per_page: 50 });
    expect(initial.data.length).toBeGreaterThan(0);
    expect(initial.meta.total).toBe(initial.data.length);

    const created = await client.users.create({
      name: 'Budi Santoso',
      email: 'budi@vexa.dev',
      role: 'Admin',
      plan: 'Enterprise',
      status: 'Active',
      country: 'Indonesia'
    });
    expect(created.data.name).toBe('Budi Santoso');
  });

  it('throws VexaValidationError (HTTP 422) on invalid user creation', async () => {
    const client = createVexaClient({ baseUrl: '' });

    await expect(
      client.users.create({
        name: '',
        email: 'invalid-email',
        role: 'Editor',
        plan: 'Team',
        status: 'Active',
        country: 'Indonesia'
      })
    ).rejects.toBeInstanceOf(VexaValidationError);
  });

  it('supports global Scout search queries', async () => {
    const client = createVexaClient({ baseUrl: '' });
    const hits = await client.search.query('a');
    expect(Array.isArray(hits.data)).toBe(true);
  });

  it('normalizes apiPrefix and authPrefix for REST, Laravel Fortify, or versioned APIs', () => {
    const restApi = createVexaClient({ baseUrl: 'http://localhost:8000/' });
    expect(restApi.baseUrl).toBe('http://localhost:8000');
    expect(restApi.apiPrefix).toBe('/api');
    expect(restApi.authPrefix).toBe('/auth');

    const laravel = createVexaClient({
      baseUrl: 'http://localhost:8000',
      apiPrefix: 'api/v1/',
      authPrefix: ''
    });
    expect(laravel.apiPrefix).toBe('/api/v1');
    expect(laravel.authPrefix).toBe('');
    expect(typeof laravel.http.get).toBe('function');
    expect(typeof laravel.http.post).toBe('function');
    expect(typeof laravel.http.put).toBe('function');
    expect(typeof laravel.http.patch).toBe('function');
    expect(typeof laravel.http.delete).toBe('function');
  });
});

describe('Vexa SDK (single-flight 401 token refresh)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('coalesces concurrent 401 responses onto a single refreshToken call and retries both', async () => {
    let currentToken = 'expired-token';
    const refreshToken = vi.fn(async () => {
      await new Promise((r) => setTimeout(r, 15));
      currentToken = 'fresh-token';
      return currentToken;
    });

    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      if (headers.Authorization === 'Bearer fresh-token') {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return new Response(JSON.stringify({ message: 'Token expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const client = createVexaClient({
      baseUrl: 'https://api.vexa.test',
      getToken: () => currentToken,
      refreshToken
    });

    const [a, b] = await Promise.all([
      client.http.get<{ ok: boolean }>('/orders'),
      client.http.get<{ ok: boolean }>('/invoices')
    ]);

    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(true);
  });

  it('invokes onHttpError(401) and rejects when refreshToken returns null', async () => {
    const refreshToken = vi.fn(async () => null);
    const onHttpError = vi.fn();

    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const client = createVexaClient({
      baseUrl: 'https://api.vexa.test',
      getToken: () => 'expired-token',
      refreshToken,
      onHttpError
    });

    await expect(client.http.get('/orders')).rejects.toBeInstanceOf(VexaValidationError);
    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(onHttpError).toHaveBeenCalledTimes(1);
    expect(onHttpError).toHaveBeenCalledWith(401, 'Unauthorized', '/api/orders');
  });
});
