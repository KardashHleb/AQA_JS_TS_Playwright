import { test, expect } from '@fixtures/index';
import { env } from '@config/env';
import { buildBooking } from '@data/bookingFactory';
import { bookingSchema } from '@schemas/booking.schema';

test.describe('Booking: PUT /booking/{id}', () => {
  test(
    'fully updates a booking with a token cookie',
    { tag: '@smoke' },
    async ({ bookingClient, token, createdBooking }) => {
      const updated = buildBooking();

      const response = await bookingClient.update(createdBooking.id, updated, { token });

      expect(response.status()).toBe(200);
      expect(bookingSchema.parse(await response.json())).toEqual(updated);

      const stored = bookingSchema.parse(await (await bookingClient.getById(createdBooking.id)).json());
      expect(stored).toEqual(updated);
    },
  );

  test('fully updates a booking with Basic auth', { tag: '@regression' }, async ({ bookingClient, createdBooking }) => {
    const updated = buildBooking();

    const response = await bookingClient.update(createdBooking.id, updated, {
      basic: { username: env.adminUsername, password: env.adminPassword },
    });

    expect(response.status()).toBe(200);
    expect(bookingSchema.parse(await response.json())).toEqual(updated);
  });

  test('returns 403 without authorization', { tag: '@regression' }, async ({ bookingClient, createdBooking }) => {
    const response = await bookingClient.update(createdBooking.id, buildBooking());

    expect(response.status()).toBe(403);
  });

  test('returns 403 with an invalid token', { tag: '@regression' }, async ({ bookingClient, createdBooking }) => {
    const response = await bookingClient.update(createdBooking.id, buildBooking(), { token: 'invalid-token' });

    expect(response.status()).toBe(403);
  });

  test(
    'returns 404 for a non-existent booking',
    {
      tag: ['@regression', '@bug'],
      annotation: { type: 'bug', description: 'BUG-009: PUT on a non-existent booking returns 405 instead of 404' },
    },
    async ({ bookingClient, token }) => {
      test.fail();
      const response = await bookingClient.update(999_999_999, buildBooking(), { token });

      expect(response.status()).toBe(404);
    },
  );
});

test.describe('Booking: PATCH /booking/{id}', () => {
  test(
    'partially updates only the given fields',
    { tag: '@smoke' },
    async ({ bookingClient, token, createdBooking }) => {
      const changes = { firstname: 'Patched', totalprice: 999 };

      const response = await bookingClient.partialUpdate(createdBooking.id, changes, { token });

      expect(response.status()).toBe(200);
      expect(bookingSchema.parse(await response.json())).toEqual({ ...createdBooking.booking, ...changes });
    },
  );

  test('updates nested booking dates', { tag: '@regression' }, async ({ bookingClient, token, createdBooking }) => {
    const bookingdates = { checkin: '2027-03-01', checkout: '2027-03-05' };

    const response = await bookingClient.partialUpdate(createdBooking.id, { bookingdates }, { token });

    expect(response.status()).toBe(200);
    expect(bookingSchema.parse(await response.json()).bookingdates).toEqual(bookingdates);
  });

  test(
    'returns 403 without authorization and keeps the booking unchanged',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const response = await bookingClient.partialUpdate(createdBooking.id, { firstname: 'Unauthorized' });

      expect(response.status()).toBe(403);

      const stored = bookingSchema.parse(await (await bookingClient.getById(createdBooking.id)).json());
      expect(stored.firstname).toBe(createdBooking.booking.firstname);
    },
  );
});
