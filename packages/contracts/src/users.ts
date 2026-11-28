import { z } from 'zod';
import { defineContract, defineRoute } from './core';
import { DateSchema, IdParamsSchema } from './common';

export const UserSchema = z.object({
  id: z.string(),
  email: z.email(),
  name: z.string(),
  createdAt: DateSchema,
});
export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = z.object({
  email: z.email(),
  name: z.string().trim().min(1).max(100),
});
export type CreateUser = z.infer<typeof CreateUserSchema>;

export const usersContract = defineContract({
  list: defineRoute({
    method: 'GET',
    path: '/users',
    response: z.array(UserSchema),
  }),
  getById: defineRoute({
    method: 'GET',
    path: '/users/:id',
    params: IdParamsSchema,
    response: UserSchema,
  }),
  create: defineRoute({
    method: 'POST',
    path: '/users',
    body: CreateUserSchema,
    response: UserSchema,
  }),
});
