import { test, expect } from '@fixtures/index';

test.describe('Health check', () => {
  test('GET /ping responds with a success status', { tag: '@smoke' }, async ({ bookingClient }) => {
    const response = await bookingClient.ping();

    expect(response.ok()).toBeTruthy();
  });

  test(
    'GET /ping returns 200 OK',
    {
      tag: ['@regression', '@bug'],
      annotation: { type: 'bug', description: 'BUG-001: /ping returns 201 Created instead of 200 OK' },
    },
    async ({ bookingClient }) => {
      test.fail();
      const response = await bookingClient.ping();

      expect(response.status()).toBe(200);
    },
  );
});
