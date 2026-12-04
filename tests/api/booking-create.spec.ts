import { test, expect } from '@fixtures/index';
import type { APIResponse } from '@playwright/test';
import type { BookingClient } from '@api/BookingClient';
import { buildBooking } from '@data/bookingFactory';
import { bookingSchema, createBookingResponseSchema } from '@schemas/booking.schema';

/** Deletes a booking if the API created one, so negative tests do not leave data behind. */
async function cleanupIfCreated(bookingClient: BookingClient, token: string, response: APIResponse): Promise<void> {
  const body: unknown = await response.json().catch(() => null);
  const parsed = createBookingResponseSchema.safeParse(body);
  if (parsed.success) {
    await bookingClient.delete(parsed.data.bookingid, { token });
  }
}

test.describe('Booking: POST /booking', () => {
  test('creates a booking and returns it with an id', { tag: '@smoke' }, async ({ bookingClient, token }) => {
    const payload = buildBooking();

    const response = await bookingClient.create(payload);

    expect(response.status()).toBe(200);
    const body = createBookingResponseSchema.parse(await response.json());
    expect(body.booking).toEqual(payload);

    await bookingClient.delete(body.bookingid, { token });
  });

  test('created booking can be read back', { tag: '@regression' }, async ({ bookingClient, token }) => {
    const payload = buildBooking();
    const { bookingid } = createBookingResponseSchema.parse(await (await bookingClient.create(payload)).json());

    const response = await bookingClient.getById(bookingid);

    expect(bookingSchema.parse(await response.json())).toEqual(payload);

    await bookingClient.delete(bookingid, { token });
  });

  test(
    'creates a booking without optional additionalneeds',
    { tag: '@regression' },
    async ({ bookingClient, token }) => {
      const payload = buildBooking();
      delete payload.additionalneeds;

      const response = await bookingClient.create(payload);

      expect(response.status()).toBe(200);
      const body = createBookingResponseSchema.parse(await response.json());
      expect(body.booking).toEqual(payload);

      await bookingClient.delete(body.bookingid, { token });
    },
  );

  test(
    'returns 400 Bad Request when required fields are missing',
    {
      tag: ['@regression', '@bug'],
      annotation: { type: 'bug', description: 'BUG-003: missing required fields return 500 instead of 400' },
    },
    async ({ bookingClient }) => {
      test.fail();
      const response = await bookingClient.create({ firstname: 'Only-firstname' });

      expect(response.status()).toBe(400);
    },
  );

  const invalidPayloads = [
    {
      bug: 'BUG-004: checkout date before checkin date is accepted',
      name: 'checkout before checkin',
      payload: buildBooking({ bookingdates: { checkin: '2027-05-10', checkout: '2027-05-01' } }),
    },
    {
      bug: 'BUG-005: negative totalprice is accepted',
      name: 'negative totalprice',
      payload: buildBooking({ totalprice: -100 }),
    },
    {
      bug: 'BUG-006: non-numeric totalprice is accepted and stored as null',
      name: 'non-numeric totalprice',
      payload: { ...buildBooking(), totalprice: 'abc' },
    },
    {
      bug: 'BUG-007: invalid date is accepted and stored as "0NaN-aN-aN"',
      name: 'invalid checkin date',
      payload: buildBooking({ bookingdates: { checkin: 'not-a-date', checkout: '2027-05-03' } }),
    },
    {
      bug: 'BUG-008: empty firstname is accepted',
      name: 'empty firstname',
      payload: buildBooking({ firstname: '' }),
    },
  ];

  for (const { bug, name, payload } of invalidPayloads) {
    test(
      `rejects a booking with ${name}`,
      { tag: ['@regression', '@bug'], annotation: { type: 'bug', description: bug } },
      async ({ bookingClient, token }) => {
        test.fail();
        const response = await bookingClient.create(payload);

        try {
          expect(response.status()).toBe(400);
        } finally {
          await cleanupIfCreated(bookingClient, token, response);
        }
      },
    );
  }
});
