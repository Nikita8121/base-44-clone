import { GetSessionHandler } from './get-session/get-session.handler';
import { GetSessionQuery } from './get-session/get-session.query';

export { GetSessionQuery };
export const AUTH_QUERY_HANDLERS = [GetSessionHandler];
