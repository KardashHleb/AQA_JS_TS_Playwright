import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Booking } from '@schemas/booking.schema';

export type BookingFilter = {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
};

/**
 * Restful Booker accepts either a `token` cookie (from POST /auth) or HTTP Basic auth
 * for write operations. Both are supported so tests can cover each option.
 */
export type BookingAuth = { token: string } | { basic: { username: string; password: string } };

export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  getIds(filter: BookingFilter = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: filter });
  }

  getById(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  create(booking: Partial<Booking> | Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  update(id: number, booking: Booking, auth?: BookingAuth): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: this.authHeaders(auth) });
  }

  partialUpdate(id: number, changes: Partial<Booking>, auth?: BookingAuth): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: this.authHeaders(auth) });
  }

  delete(id: number, auth?: BookingAuth): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeaders(auth) });
  }

  private authHeaders(auth?: BookingAuth): Record<string, string> {
    if (!auth) return {};
    if ('token' in auth) return { Cookie: `token=${auth.token}` };
    const encoded = Buffer.from(`${auth.basic.username}:${auth.basic.password}`).toString('base64');
    return { Authorization: `Basic ${encoded}` };
  }
}
