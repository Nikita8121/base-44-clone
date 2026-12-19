import { z } from 'zod';
import { defineContract, defineRoute } from './core';

/** Every route of this contract starts with this path. */
const BASE_PATH = '/health';

export const healthContract = defineContract({
  check: defineRoute({
    method: 'GET',
    path: BASE_PATH,
    response: z.object({ status: z.literal('ok'), db: z.enum(['up', 'down']) }),
  }),
});
