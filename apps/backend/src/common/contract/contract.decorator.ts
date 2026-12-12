import {
  applyDecorators,
  HttpCode,
  RequestMapping,
  RequestMethod,
  SetMetadata,
} from '@nestjs/common';
import type { HttpMethod, RouteContract } from '@app/contracts';

export const CONTRACT_ROUTE = Symbol('contract:route');

const METHODS: Record<HttpMethod, RequestMethod> = {
  GET: RequestMethod.GET,
  POST: RequestMethod.POST,
  PUT: RequestMethod.PUT,
  PATCH: RequestMethod.PATCH,
  DELETE: RequestMethod.DELETE,
};

/**
 * Binds a controller method to a contract route: registers method + path,
 * sets the success status code and stores the route for `@Input()` and the
 * response serializer. Use on controllers declared with `@Controller()` (no prefix).
 *
 * @example
 *   @Contract(contract.users.create)
 *   create(@Input() { body }: RouteInput<typeof contract.users.create>) { ... }
 */
export const Contract = (route: RouteContract) =>
  applyDecorators(
    RequestMapping({ path: route.path, method: METHODS[route.method] }),
    HttpCode(route.status ?? (route.method === 'POST' ? 201 : 200)),
    SetMetadata(CONTRACT_ROUTE, route),
  );
