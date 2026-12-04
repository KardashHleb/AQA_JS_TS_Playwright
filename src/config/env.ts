import dotenv from 'dotenv';

dotenv.config({ quiet: true });

/**
 * Runtime configuration. Values come from environment variables (or a local .env file)
 * and fall back to the public defaults of the Restful Booker sandbox.
 */
export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://restful-booker.herokuapp.com',
  adminUsername: process.env.ADMIN_USERNAME ?? 'admin',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'password123',
} as const;
