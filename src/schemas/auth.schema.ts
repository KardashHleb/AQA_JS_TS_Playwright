import { z } from 'zod';

export const authSuccessSchema = z.strictObject({
  token: z.string().min(1),
});

export const authFailureSchema = z.strictObject({
  reason: z.string(),
});

export type Credentials = {
  username: string;
  password: string;
};
