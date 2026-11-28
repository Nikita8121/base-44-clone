import { GetUserByIdHandler } from './get-user-by-id/get-user-by-id.handler';
import { GetUserByIdQuery } from './get-user-by-id/get-user-by-id.query';
import { ListUsersHandler } from './list-users/list-users.handler';
import { ListUsersQuery } from './list-users/list-users.query';

export { GetUserByIdQuery, ListUsersQuery };
export const USERS_QUERY_HANDLERS = [GetUserByIdHandler, ListUsersHandler];
