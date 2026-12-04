import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '@config/env';
import { authSuccessSchema, type Credentials } from '@schemas/auth.schema';

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  /** Raw call: returns the response as is, for tests that check status codes and bodies. */
  createToken(credentials: Credentials): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }

  /** Happy-path helper: returns a valid token for the admin user or throws. */
  async getAdminToken(): Promise<string> {
    const response = await this.createToken({ username: env.adminUsername, password: env.adminPassword });
    if (!response.ok()) {
      throw new Error(`Failed to get auth token: ${response.status()} ${await response.text()}`);
    }
    return authSuccessSchema.parse(await response.json()).token;
  }
}
