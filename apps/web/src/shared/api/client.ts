import {
  ApiErrorSchema,
  buildPath,
  type HasInput,
  type RouteContract,
  type RouteOutput,
  type RouteRequest,
} from '@app/contracts';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type CallArgs<R extends RouteContract> =
  HasInput<R> extends true
    ? [input: RouteRequest<R>, init?: RequestInit]
    : [input?: RouteRequest<R>, init?: RequestInit];

/**
 * Typed fetch for a contract route.
 *   await call(contract.users.getById, { params: { id } })
 * The response is parsed with the route's Zod schema (dates become `Date`s).
 */
export async function call<R extends RouteContract>(
  route: R,
  ...[input, init]: CallArgs<R>
): Promise<RouteOutput<R>> {
  const { params, query, body } = (input ?? {}) as {
    params?: Record<string, unknown>;
    query?: Record<string, unknown>;
    body?: unknown;
  };

  const url = new URL(buildPath(route.path, params), BASE_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null) continue;
    for (const v of Array.isArray(value) ? value : [value]) url.searchParams.append(key, String(v));
  }

  const res = await fetch(url, {
    // Send and receive the httpOnly session cookie (the API is on another origin).
    credentials: 'include',
    ...init,
    method: route.method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...init?.headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json: unknown = res.status === 204 ? undefined : await res.json().catch(() => undefined);

  if (!res.ok) {
    const parsed = ApiErrorSchema.safeParse(json);
    throw parsed.success
      ? new ApiError(parsed.data.statusCode, parsed.data.message, parsed.data.details)
      : new ApiError(res.status, res.statusText);
  }

  return route.response.parse(json) as RouteOutput<R>;
}
