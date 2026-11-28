import { contract } from '@app/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { call } from '@/shared/api';

const c = contract.files;

export const filesKeys = { all: ['files'] as const };

export const useFiles = () => useQuery({ queryKey: filesKeys.all, queryFn: () => call(c.list) });

/** createUpload → PUT bytes straight to S3 → completeUpload */
export const useUploadFile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const contentType = file.type || 'application/octet-stream';
      const { file: record, uploadUrl } = await call(c.createUpload, {
        body: { filename: file.name, contentType, size: file.size },
      });

      const put = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: file,
      });
      if (!put.ok) throw new Error(`Upload to storage failed (${put.status})`);

      return call(c.completeUpload, { params: { id: record.id } });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: filesKeys.all }),
  });
};

export const useDeleteFile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => call(c.remove, { params: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: filesKeys.all }),
  });
};

export const getDownloadUrl = async (id: string) =>
  (await call(c.getDownloadUrl, { params: { id } })).url;
