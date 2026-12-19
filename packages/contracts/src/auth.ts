import { z } from 'zod';
import { OkSchema } from './common';
import { defineContract, defineRoute } from './core';
import { UserSchema } from './users';
import { UserWorkspaceSchema } from './workspaces';

const EmailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const SignUpSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: EmailSchema,
  password: z.string().min(8).max(128),
});
export type SignUp = z.infer<typeof SignUpSchema>;

export const SignInSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1).max(128),
});
export type SignIn = z.infer<typeof SignInSchema>;

/** The signed-in user and the workspaces they belong to. */
export const SessionSchema = z.object({
  user: UserSchema,
  workspaces: z.array(UserWorkspaceSchema),
});
export type Session = z.infer<typeof SessionSchema>;

/**
 * Sign-up and sign-in set an httpOnly `access_token` cookie (30 days); every
 * other route reads it. Sign-out clears it.
 */
/** Every route of this contract starts with this path. */
const BASE_PATH = '/auth';

export const authContract = defineContract({
  signUp: defineRoute({
    method: 'POST',
    path: `${BASE_PATH}/sign-up`,
    body: SignUpSchema,
    response: SessionSchema,
  }),
  signIn: defineRoute({
    method: 'POST',
    path: `${BASE_PATH}/sign-in`,
    body: SignInSchema,
    response: SessionSchema,
    status: 200,
  }),
  signOut: defineRoute({
    method: 'POST',
    path: `${BASE_PATH}/sign-out`,
    response: OkSchema,
    status: 200,
  }),
  me: defineRoute({
    method: 'GET',
    path: `${BASE_PATH}/me`,
    response: SessionSchema,
  }),
});
