import { getDownloadUrl, useDeleteFile, useFiles, useUploadFile } from '../api/files';

export function FilesPage() {
  const files = useFiles();
  const upload = useUploadFile();
  const remove = useDeleteFile();

  const download = async (id: string) => {
    window.open(await getDownloadUrl(id), '_blank', 'noopener');
  };

  return (
    <section>
      <h2>Files</h2>
      <input
        type="file"
        disabled={upload.isPending}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload.mutate(file);
          e.target.value = '';
        }}
      />
      {upload.isPending && <p>Uploading…</p>}
      {upload.error && <p className="error">{upload.error.message}</p>}
      <ul>
        {files.data?.map((f) => (
          <li key={f.id}>
            {f.filename} ({formatSize(f.size)}){' '}
            <button onClick={() => void download(f.id)}>Download</button>{' '}
            <button onClick={() => remove.mutate(f.id)} disabled={remove.isPending}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const formatSize = (bytes: number | null) =>
  bytes == null ? '?' : bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
