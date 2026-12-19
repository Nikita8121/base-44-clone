import type { IUser } from '@/modules/users';
import type { UserWorkspace } from '@/modules/workspaces';

export interface Session {
  user: IUser;
  workspaces: UserWorkspace[];
}

/** Result of sign-up / sign-in: the session for the body, the token for the cookie. */
export interface AuthResult {
  session: Session;
  token: string;
}

/** Payload of the signed access token. */
export interface AccessTokenPayload {
  sub: string;
}

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const ACCESS_TOKEN_TTL_DAYS = 30;
