import {
  BadRequestException,
  createParamDecorator,
  InternalServerErrorException,
  type ExecutionContext,
} from '@nestjs/common';
import type { RouteContract } from '@app/contracts';
import type { Request } from 'express';
import { z } from 'zod';
import { CONTRACT_ROUTE } from './contract.decorator';

const PARTS = ['params', 'query', 'body'] as const;

/**
 * Parses `params`, `query` and `body` with the schemas of the route bound by
 * `@Contract()`. Responds 400 with per-part Zod issues on failure.
 * Type the parameter with `RouteInput<typeof route>`.
 */
export const Input = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const route = Reflect.getMetadata(CONTRACT_ROUTE, ctx.getHandler()) as RouteContract | undefined;
  if (!route) {
    throw new InternalServerErrorException('@Input() used on a handler without @Contract()');
  }

  const req = ctx.switchToHttp().getRequest<Request>();
  const input: Record<string, unknown> = {};
  const errors: Record<string, unknown> = {};

  for (const part of PARTS) {
    const schema = route[part];
    if (!schema) continue;
    const result = schema.safeParse(req[part]);
    if (result.success) input[part] = result.data;
    else errors[part] = z.flattenError(result.error);
  }

  if (Object.keys(errors).length > 0) {
    throw new BadRequestException({ message: 'Validation failed', details: errors });
  }
  return input;
});
