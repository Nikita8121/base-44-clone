import { SignInCommand } from './sign-in/sign-in.command';
import { SignInHandler } from './sign-in/sign-in.handler';
import { SignOutCommand } from './sign-out/sign-out.command';
import { SignOutHandler } from './sign-out/sign-out.handler';
import { SignUpCommand } from './sign-up/sign-up.command';
import { SignUpHandler } from './sign-up/sign-up.handler';

export { SignInCommand, SignOutCommand, SignUpCommand };
export const AUTH_COMMAND_HANDLERS = [SignUpHandler, SignInHandler, SignOutHandler];
