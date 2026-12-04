import { test, expect } from '@fixtures/index';
import { env } from '@config/env';
import { authFailureSchema, authSuccessSchema } from '@schemas/auth.schema';

test.describe('Auth: POST /auth', () => {
  test('returns a token for valid credentials', { tag: '@smoke' }, async ({ authClient }) => {
    const response = await authClient.createToken({ username: env.adminUsername, password: env.adminPassword });

    expect(response.status()).toBe(200);
    const body = authSuccessSchema.parse(await response.json());
    expect(body.token).toMatch(/^\w+$/);
  });

  test('returns a new token on every call', { tag: '@regression' }, async ({ authClient }) => {
    const [first, second] = await Promise.all([authClient.getAdminToken(), authClient.getAdminToken()]);

    expect(first).not.toBe(second);
  });

  const invalidCredentials = [
    { name: 'wrong password', credentials: { username: env.adminUsername, password: 'wrong-password' } },
    { name: 'unknown user', credentials: { username: 'unknown-user', password: env.adminPassword } },
    { name: 'empty credentials', credentials: { username: '', password: '' } },
  ];

  for (const { name, credentials } of invalidCredentials) {
    test(`does not return a token for ${name}`, { tag: '@regression' }, async ({ authClient }) => {
      const response = await authClient.createToken(credentials);

      const body = authFailureSchema.parse(await response.json());
      expect(body.reason).toBe('Bad credentials');
    });
  }

  test(
    'returns 401 Unauthorized for invalid credentials',
    {
      tag: ['@regression', '@bug'],
      annotation: { type: 'bug', description: 'BUG-002: invalid credentials return 200 OK instead of 401' },
    },
    async ({ authClient }) => {
      test.fail();
      const response = await authClient.createToken({ username: env.adminUsername, password: 'wrong-password' });

      expect(response.status()).toBe(401);
    },
  );
});
