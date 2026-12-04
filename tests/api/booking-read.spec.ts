import { test, expect } from '@fixtures/index';
import { bookingIdListSchema, bookingSchema } from '@schemas/booking.schema';

test.describe('Booking: read', () => {
  test('GET /booking returns a list of booking ids', { tag: '@smoke' }, async ({ bookingClient }) => {
    const response = await bookingClient.getIds();

    expect(response.status()).toBe(200);
    const ids = bookingIdListSchema.parse(await response.json());
    expect(ids.length).toBeGreaterThan(0);
  });

  test('GET /booking/{id} returns the booking', { tag: '@smoke' }, async ({ bookingClient, createdBooking }) => {
    const response = await bookingClient.getById(createdBooking.id);

    expect(response.status()).toBe(200);
    const booking = bookingSchema.parse(await response.json());
    expect(booking).toEqual(createdBooking.booking);
  });

  test('GET /booking can be filtered by name', { tag: '@regression' }, async ({ bookingClient, createdBooking }) => {
    const { firstname, lastname } = createdBooking.booking;

    const response = await bookingClient.getIds({ firstname, lastname });

    expect(response.status()).toBe(200);
    const ids = bookingIdListSchema.parse(await response.json());
    expect(ids).toContainEqual({ bookingid: createdBooking.id });
  });

  test(
    'GET /booking returns an empty list for a non-matching filter',
    { tag: '@regression' },
    async ({ bookingClient }) => {
      const response = await bookingClient.getIds({ firstname: `no-such-name-${Date.now()}` });

      expect(response.status()).toBe(200);
      expect(bookingIdListSchema.parse(await response.json())).toEqual([]);
    },
  );

  test('GET /booking/{id} returns 404 for a non-existent id', { tag: '@regression' }, async ({ bookingClient }) => {
    const response = await bookingClient.getById(999_999_999);

    expect(response.status()).toBe(404);
  });
});
