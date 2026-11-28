import { GetFileDownloadUrlHandler } from './get-file-download-url/get-file-download-url.handler';
import { GetFileDownloadUrlQuery } from './get-file-download-url/get-file-download-url.query';
import { ListFilesHandler } from './list-files/list-files.handler';
import { ListFilesQuery } from './list-files/list-files.query';

export { GetFileDownloadUrlQuery, ListFilesQuery };
export const FILES_QUERY_HANDLERS = [ListFilesHandler, GetFileDownloadUrlHandler];
