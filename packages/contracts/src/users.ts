import { z } from 'zod';
import { defineContract, defineRoute } from './core';
import { DateSchema, IdParamsSchema } from './common';

export const UserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
  createdAt: DateSchema,
});
export type User = z.infer<typeof UserSchema>;

/** Every route of this contract starts with this path. */
const BASE_PATH = '/users';

export const usersContract = defineContract({
  list: defineRoute({
    method: 'GET',
    path: BASE_PATH,
    response: z.array(UserSchema),
  }),
  getById: defineRoute({
    method: 'GET',
    path: `${BASE_PATH}/:id`,
    params: IdParamsSchema,
    response: UserSchema,
  }),
});
