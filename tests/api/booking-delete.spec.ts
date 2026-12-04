import { test, expect } from '@fixtures/index';

test.describe('Booking: DELETE /booking/{id}', () => {
  test(
    'deletes a booking so it can no longer be read',
    { tag: '@smoke' },
    async ({ bookingClient, token, createdBooking }) => {
      const response = await bookingClient.delete(createdBooking.id, { token });

      expect(response.ok()).toBeTruthy();
      expect((await bookingClient.getById(createdBooking.id)).status()).toBe(404);
    },
  );

  test(
    'returns 403 without authorization and keeps the booking',
    { tag: '@regression' },
    async ({ bookingClient, createdBooking }) => {
      const response = await bookingClient.delete(createdBooking.id);

      expect(response.status()).toBe(403);
      expect((await bookingClient.getById(createdBooking.id)).status()).toBe(200);
    },
  );

  test(
    'returns 204 No Content on success',
    {
      tag: ['@regression', '@bug'],
      annotation: { type: 'bug', description: 'BUG-010: successful DELETE returns 201 Created instead of 204/200' },
    },
    async ({ bookingClient, token, createdBooking }) => {
      test.fail();
      const response = await bookingClient.delete(createdBooking.id, { token });

      expect(response.status()).toBe(204);
    },
  );

  test(
    'returns 404 for an already deleted booking',
    {
      tag: ['@regression', '@bug'],
      annotation: { type: 'bug', description: 'BUG-011: DELETE on a non-existent booking returns 405 instead of 404' },
    },
    async ({ bookingClient, token, createdBooking }) => {
      test.fail();
      await bookingClient.delete(createdBooking.id, { token });

      const response = await bookingClient.delete(createdBooking.id, { token });

      expect(response.status()).toBe(404);
    },
  );
});
