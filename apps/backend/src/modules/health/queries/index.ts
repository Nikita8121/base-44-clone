import { GetHealthHandler } from './get-health/get-health.handler';
import { GetHealthQuery } from './get-health/get-health.query';

export { GetHealthQuery };
export const HEALTH_QUERY_HANDLERS = [GetHealthHandler];
