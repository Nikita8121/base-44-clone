import { filesContract } from './files';
import { healthContract } from './health';
import { usersContract } from './users';

export * from './core';
export * from './common';
export * from './files';
export * from './health';
export * from './users';

/** Every API route, grouped by domain. */
export const contract = {
  health: healthContract,
  users: usersContract,
  files: filesContract,
} as const;
