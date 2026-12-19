import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { SignOutCommand } from './sign-out.command';

@CommandHandler(SignOutCommand)
export class SignOutHandler implements ICommandHandler<SignOutCommand> {
  execute(): Promise<{ ok: true }> {
    return Promise.resolve({ ok: true });
  }
}
