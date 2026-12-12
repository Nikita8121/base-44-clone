// Module-internal. Never re-export from the module's root index.ts.
import { FilesRepository } from './files.repository';

export { FilesRepository };
export const FILES_REPOSITORIES = [FilesRepository];
