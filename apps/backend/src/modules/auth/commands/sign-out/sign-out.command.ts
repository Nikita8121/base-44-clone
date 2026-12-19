import { Command } from '@nestjs/cqrs';

/**
 * Tokens are stateless JWTs, so there is nothing to revoke server-side: the
 * controller's interceptor clears the cookie. Kept as a command so the
 * controller stays dispatch-only and revocation has a home later.
 */
export class SignOutCommand extends Command<{ ok: true }> {}
