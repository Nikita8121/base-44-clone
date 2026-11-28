export type FileStatus = 'PENDING' | 'UPLOADED';

/** A file stored in S3, tracked in the DB. */
export interface FileRecord {
  id: string;
  key: string;
  filename: string;
  contentType: string;
  size: number | null;
  status: FileStatus;
  ownerId: string | null;
  createdAt: Date;
}

export interface CreateFileData {
  key: string;
  filename: string;
  contentType: string;
  size: number;
  ownerId?: string;
}

export interface CreateFileUploadData {
  filename: string;
  contentType: string;
  size: number;
}

export interface FileUpload {
  file: FileRecord;
  uploadUrl: string;
}
