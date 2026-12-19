import type { FileDto } from '@app/contracts';
import { useRef } from 'react';
import { Alert, Button, Card } from '@/shared/ui';
import { getDownloadUrl, useDeleteFile, useFiles, useUploadFile } from '../api/files';

export function FilesPage() {
  const files = useFiles();
  const upload = useUploadFile();
  const remove = useDeleteFile();
  const input = useRef<HTMLInputElement>(null);

  const download = async (id: string) => {
    window.open(await getDownloadUrl(id), '_blank', 'noopener');
  };

  const error = files.error ?? upload.error ?? remove.error;

  return (
    <section className="space-y-8">
      <header className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[34px] font-semibold tracking-tight">Files</h1>
          <p className="mt-1 text-[17px] text-ink-muted">Everything uploaded to your workspace.</p>
        </div>
        <Button disabled={upload.isPending} onClick={() => input.current?.click()}>
          {upload.isPending ? 'Uploading…' : 'Upload file'}
        </Button>
        <input
          ref={input}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload.mutate(file);
            e.target.value = '';
          }}
        />
      </header>

      {error && <Alert>{error.message}</Alert>}

      <Card className="overflow-hidden">
        {files.isPending ? (
          <p className="px-6 py-12 text-center text-[15px] text-ink-muted">Loading…</p>
        ) : !files.data?.length ? (
          <div className="px-6 py-16 text-center">
            <p className="text-[17px] font-medium text-ink-muted">No files yet</p>
            <p className="mt-1 text-[14px] text-ink-faint">Upload a file to see it here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06]">
            {files.data.map((file) => (
              <FileRow
                key={file.id}
                file={file}
                deleting={remove.isPending && remove.variables === file.id}
                onDownload={() => void download(file.id)}
                onDelete={() => remove.mutate(file.id)}
              />
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

function FileRow({
  file,
  deleting,
  onDownload,
  onDelete,
}: {
  file: FileDto;
  deleting: boolean;
  onDownload: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex items-center gap-4 px-6 py-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-canvas text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
        {extension(file.filename)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{file.filename}</p>
        <p className="text-[13px] text-ink-muted">
          {formatSize(file.size)} · {file.createdAt.toLocaleDateString()}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="sm" onClick={onDownload}>
          Download
        </Button>
        <Button variant="danger" size="sm" disabled={deleting} onClick={onDelete}>
          Delete
        </Button>
      </div>
    </li>
  );
}

const extension = (filename: string) => {
  const dot = filename.lastIndexOf('.');
  return dot > 0 ? filename.slice(dot + 1, dot + 5) : 'file';
};

const formatSize = (bytes: number | null) =>
  bytes == null
    ? '—'
    : bytes < 1024
      ? `${bytes} B`
      : bytes < 1024 * 1024
        ? `${(bytes / 1024).toFixed(1)} KB`
        : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
