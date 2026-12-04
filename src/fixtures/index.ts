import { test as base, expect } from '@playwright/test';
import { AuthClient } from '@api/AuthClient';
import { BookingClient } from '@api/BookingClient';
import { buildBooking } from '@data/bookingFactory';
import { createBookingResponseSchema, type Booking } from '@schemas/booking.schema';

type CreatedBooking = {
  id: number;
  booking: Booking;
};

type ApiFixtures = {
  authClient: AuthClient;
  bookingClient: BookingClient;
  /** Valid admin token for write operations. */
  token: string;
  /** A fresh booking created before the test and deleted after it. */
  createdBooking: CreatedBooking;
};

export const test = base.extend<ApiFixtures>({
  authClient: async ({ request }, use) => {
    await use(new AuthClient(request));
  },

  bookingClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  token: async ({ authClient }, use) => {
    await use(await authClient.getAdminToken());
  },

  createdBooking: async ({ bookingClient, token }, use) => {
    const payload = buildBooking();
    const response = await bookingClient.create(payload);
    expect(response.ok(), 'Precondition: booking should be created').toBeTruthy();
    const { bookingid, booking } = createBookingResponseSchema.parse(await response.json());

    await use({ id: bookingid, booking });

    // Cleanup. The booking may already be deleted by the test itself, so the result is not asserted.
    await bookingClient.delete(bookingid, { token });
  },
});

export { expect };
