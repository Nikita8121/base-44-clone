import { z } from 'zod';

export const IdParamsSchema = z.object({ id: z.string().min(1) });

/** Dates travel as ISO strings and are parsed into `Date` on read. */
export const DateSchema = z.coerce.date();

export const OkSchema = z.object({ ok: z.literal(true) });
