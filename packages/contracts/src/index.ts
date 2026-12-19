import { authContract } from './auth';
import { filesContract } from './files';
import { healthContract } from './health';
import { usersContract } from './users';

export * from './core';
export * from './common';
export * from './auth';
export * from './files';
export * from './health';
export * from './users';
export * from './workspaces';

/** Every API route, grouped by domain. */
export const contract = {
  health: healthContract,
  auth: authContract,
  users: usersContract,
  files: filesContract,
} as const;
