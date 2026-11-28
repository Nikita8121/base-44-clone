import { CreateUserCommand } from './create-user/create-user.command';
import { CreateUserHandler } from './create-user/create-user.handler';

export { CreateUserCommand };
export const USERS_COMMAND_HANDLERS = [CreateUserHandler];
