import { z } from 'zod';
import { defineContract, defineRoute } from './core';

export const healthContract = defineContract({
  check: defineRoute({
    method: 'GET',
    path: '/health',
    response: z.object({ status: z.literal('ok'), db: z.enum(['up', 'down']) }),
  }),
});
