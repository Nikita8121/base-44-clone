import { z } from 'zod';

/**
 * Minimal, framework-agnostic API contract.
 *
 * A route describes one HTTP endpoint: method, path and Zod schemas for its
 * inputs (params / query / body) and its successful response. The backend uses
 * it to register + validate handlers, the frontend uses it to build a typed
 * client. Errors share a single shape (`ApiErrorSchema`).
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RouteContract {
  method: HttpMethod;
  /** Express-style path, e.g. `/users/:id` */
  path: string;
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
  response: z.ZodType;
  /** Success status code (defaults: POST → 201, others → 200) */
  status?: number;
  summary?: string;
}

export const defineRoute = <const R extends RouteContract>(route: R): R => route;

/** Group routes of one domain: `defineContract({ list: defineRoute(...), ... })` */
export const defineContract = <const C extends Record<string, RouteContract>>(contract: C): C =>
  contract;

type InferIfDefined<
  K extends 'params' | 'query' | 'body',
  R extends RouteContract,
> = R[K] extends z.ZodType ? { [P in K]: z.infer<R[K]> } : { [P in K]?: never };

type InputIfDefined<
  K extends 'params' | 'query' | 'body',
  R extends RouteContract,
> = R[K] extends z.ZodType ? { [P in K]: z.input<R[K]> } : { [P in K]?: never };

/** Validated input as seen by the server handler (after Zod parsing/coercion). */
export type RouteInput<R extends RouteContract> = InferIfDefined<'params', R> &
  InferIfDefined<'query', R> &
  InferIfDefined<'body', R>;

/** Input as provided by the client (before parsing). */
export type RouteRequest<R extends RouteContract> = InputIfDefined<'params', R> &
  InputIfDefined<'query', R> &
  InputIfDefined<'body', R>;

/** Successful response body. */
export type RouteOutput<R extends RouteContract> = z.infer<R['response']>;

/** Wire format of the response (e.g. Dates as ISO strings). */
export type RouteResponse<R extends RouteContract> = z.input<R['response']>;

/** Does a request object have any required key (so the client can make it optional)? */
export type HasInput<R extends RouteContract> = R['params'] extends z.ZodType
  ? true
  : R['query'] extends z.ZodType
    ? true
    : R['body'] extends z.ZodType
      ? true
      : false;

export const ApiErrorSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  /** Field-level validation issues, keyed by input part (`body`, `query`, `params`). */
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

/** Replace `:param` segments with values. */
export const buildPath = (path: string, params?: Record<string, unknown>): string =>
  path.replace(/:([A-Za-z0-9_]+)/g, (_, key: string) => {
    const value = params?.[key];
    if (value === undefined || value === null) throw new Error(`Missing path param "${key}"`);
    return encodeURIComponent(String(value));
  });
