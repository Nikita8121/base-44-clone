import { z } from 'zod';

export const WorkspaceRoleSchema = z.enum(['ADMIN', 'MEMBER']);
export type WorkspaceRole = z.infer<typeof WorkspaceRoleSchema>;

/** A workspace as seen by one of its members. */
export const UserWorkspaceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  role: WorkspaceRoleSchema,
});
export type UserWorkspace = z.infer<typeof UserWorkspaceSchema>;
