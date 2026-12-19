import { z } from 'zod';

/** IDs are UUID v7. Validating them here keeps malformed ids from reaching Postgres. */
export const IdParamsSchema = z.object({ id: z.uuid() });

/** Dates travel as ISO strings and are parsed into `Date` on read. */
export const DateSchema = z.coerce.date();

export const OkSchema = z.object({ ok: z.literal(true) });
