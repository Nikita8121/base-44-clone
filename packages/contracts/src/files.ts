import { z } from 'zod';
import { defineContract, defineRoute } from './core';
import { DateSchema, IdParamsSchema, OkSchema } from './common';

export const MAX_UPLOAD_SIZE = 50 * 1024 * 1024; // 50 MB

export const FileStatusSchema = z.enum(['PENDING', 'UPLOADED']);
export type FileStatus = z.infer<typeof FileStatusSchema>;

export const FileSchema = z.object({
  id: z.uuid(),
  key: z.string(),
  filename: z.string(),
  contentType: z.string(),
  size: z.number().int().nullable(),
  status: FileStatusSchema,
  ownerId: z.string().nullable(),
  createdAt: DateSchema,
});
export type FileDto = z.infer<typeof FileSchema>;

export const CreateUploadSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().min(1).max(255),
  size: z.number().int().positive().max(MAX_UPLOAD_SIZE),
});
export type CreateUpload = z.infer<typeof CreateUploadSchema>;

/** Every route of this contract starts with this path. */
const BASE_PATH = '/files';

export const filesContract = defineContract({
  /** Creates a PENDING file record and returns a presigned PUT url. */
  createUpload: defineRoute({
    method: 'POST',
    path: BASE_PATH,
    body: CreateUploadSchema,
    response: z.object({ file: FileSchema, uploadUrl: z.url() }),
  }),
  /** Call after the client PUT the bytes to `uploadUrl`; verifies the object exists. */
  completeUpload: defineRoute({
    method: 'POST',
    path: `${BASE_PATH}/:id/complete`,
    params: IdParamsSchema,
    response: FileSchema,
    status: 200,
  }),
  list: defineRoute({
    method: 'GET',
    path: BASE_PATH,
    response: z.array(FileSchema),
  }),
  getDownloadUrl: defineRoute({
    method: 'GET',
    path: `${BASE_PATH}/:id/download-url`,
    params: IdParamsSchema,
    response: z.object({ url: z.url() }),
  }),
  remove: defineRoute({
    method: 'DELETE',
    path: `${BASE_PATH}/:id`,
    params: IdParamsSchema,
    response: OkSchema,
  }),
});
