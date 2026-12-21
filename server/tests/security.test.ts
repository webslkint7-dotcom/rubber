import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';

// Provide valid test env vars before importing app/env
process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '3306';
process.env.DB_NAME = 'rubber_platform';
process.env.DB_USER = 'rubber_app';
process.env.DB_PASSWORD = 'Test_App_Password_2026!';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_key_minimum_32_characters_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_key_minimum_32_characters_long';
process.env.COOKIE_SECURE = 'false';

let server: http.Server;
let baseUrl: string;

function signTestAccessToken(id: number, role: 'customer' | 'editor' | 'admin') {
  return jwt.sign(
    { email: `${role}@rubberneu.com`, role },
    process.env.JWT_ACCESS_SECRET!,
    { subject: String(id), expiresIn: '10m' }
  );
}

describe('Phase 6 Security & RBAC Integration Suite', () => {
  before(async () => {
    const { createApp } = await import('../src/app.js');
    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Failed to bind test server');
    }
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('GET /api/health returns 200 with Helmet CSP and without x-powered-by', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));
  });

  it('rejects disallowed CORS origins with 403', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(res.status, 403);
  });

  it('returns 401 for unauthenticated access to protected routes', async () => {
    const protectedEndpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/bookstore/cart' },
      { method: 'GET', path: '/api/bookstore/wishlist' },
      { method: 'POST', path: '/api/bookstore/checkout' },
      { method: 'GET', path: '/api/admin/overview' },
      { method: 'GET', path: '/api/admin/orders' },
    ];

    for (const ep of protectedEndpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401, `Expected 401 on ${ep.method} ${ep.path}`);
    }
  });

  it('enforces RBAC: customer and editor receive 403 on /api/admin/overview', async () => {
    const customerToken = signTestAccessToken(10, 'customer');
    const editorToken = signTestAccessToken(11, 'editor');

    const resCustomer = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Cookie: `access_token=${customerToken}` },
    });
    assert.equal(resCustomer.status, 403);

    const resEditor = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Cookie: `access_token=${editorToken}` },
    });
    assert.equal(resEditor.status, 403);
  });

  it('enforces RBAC on POST /api/articles: customer gets 403, editor passes auth to Zod validation (400)', async () => {
    const customerToken = signTestAccessToken(10, 'customer');
    const editorToken = signTestAccessToken(11, 'editor');

    const resCustomer = await fetch(`${baseUrl}/api/articles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `access_token=${customerToken}`,
      },
      body: JSON.stringify({}),
    });
    assert.equal(resCustomer.status, 403);

    const resEditor = await fetch(`${baseUrl}/api/articles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `access_token=${editorToken}`,
      },
      body: JSON.stringify({ title: 'x' }),
    });
    assert.equal(resEditor.status, 400);
  });

  it('validates checkout payload with Zod before touching DB (400 on empty items)', async () => {
    const customerToken = signTestAccessToken(10, 'customer');
    const res = await fetch(`${baseUrl}/api/bookstore/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `access_token=${customerToken}`,
      },
      body: JSON.stringify({
        items: [],
        fulfillmentType: 'delivery',
        contactPhone: '123',
      }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('rejects invalid directory section parameter with 400', async () => {
    const res = await fetch(`${baseUrl}/api/directory/invalid_section_name`);
    assert.equal(res.status, 400);
  });
});
