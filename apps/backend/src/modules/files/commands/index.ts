import { CompleteFileUploadCommand } from './complete-file-upload/complete-file-upload.command';
import { CompleteFileUploadHandler } from './complete-file-upload/complete-file-upload.handler';
import { CreateFileUploadCommand } from './create-file-upload/create-file-upload.command';
import { CreateFileUploadHandler } from './create-file-upload/create-file-upload.handler';
import { DeleteFileCommand } from './delete-file/delete-file.command';
import { DeleteFileHandler } from './delete-file/delete-file.handler';

export { CompleteFileUploadCommand, CreateFileUploadCommand, DeleteFileCommand };
export const FILES_COMMAND_HANDLERS = [
  CreateFileUploadHandler,
  CompleteFileUploadHandler,
  DeleteFileHandler,
];
