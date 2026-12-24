import { useId, useRef, useState, type DragEvent } from "react";

export interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type?: string;
}

export interface SculptedFileDropzoneProps {
  files?: AttachedFile[];
  defaultFiles?: AttachedFile[];
  onChange?: (files: AttachedFile[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  title?: string;
  hint?: string;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileExt(name: string): string {
  const parts = name.split(".");
  if (parts.length < 2) return "FILE";
  return parts[parts.length - 1].slice(0, 4).toUpperCase();
}

export function SculptedFileDropzone({
  files: controlledFiles,
  defaultFiles = [],
  onChange,
  accept,
  multiple = true,
  maxFiles = 5,
  title = "拖拽文件至此，或点击选择",
  hint = "支持 JSON、PNG、SVG 或 PDF · 最多 5 个附件",
  className = "",
}: SculptedFileDropzoneProps) {
  const [internalFiles, setInternalFiles] = useState<AttachedFile[]>(defaultFiles);
  const [dragging, setDragging] = useState(false);

  const isControlled = controlledFiles !== undefined;
  const currentFiles = isControlled ? controlledFiles : internalFiles;
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const dragDepthRef = useRef(0);

  const updateFiles = (next: AttachedFile[]) => {
    if (!isControlled) setInternalFiles(next);
    onChange?.(next);
  };

  const addFileList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const remaining = Math.max(0, maxFiles - currentFiles.length);
    if (remaining === 0) return;

    const incoming: AttachedFile[] = Array.from(list)
      .slice(0, remaining)
      .map((file, idx) => ({
        id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
        name: file.name,
        size: file.size,
        type: file.type,
      }));

    updateFiles([...currentFiles, ...incoming]);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current += 1;
    setDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    addFileList(e.dataTransfer.files);
  };

  const removeFile = (id: string) => {
    updateFiles(currentFiles.filter((f) => f.id !== id));
  };

  const atLimit = currentFiles.length >= maxFiles;

  return (
    <div className={`space-y-3 ${className}`}>
      <div
        onDragEnter={handleDragEnter}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "rounded-card-lg border-2 border-dashed p-5 text-center motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier",
          dragging
            ? "border-accent bg-surface-2"
            : "border-surface-3 bg-bg",
          atLimit ? "opacity-60" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={atLimit}
          onChange={(e) => {
            addFileList(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />

        <div className={`${dragging ? "forma-spring-pop motion-safe:-translate-y-1" : ""} motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-spring mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-surface text-ink-2`}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 16V4m0 0l-4 4m4-4l4 4" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
        </div>

        <div className="text-[13px] font-semibold tracking-tight text-ink">
          {atLimit ? "已达到附件数量上限" : title}
        </div>
        <p className="mt-1 text-xs text-ink-3">{hint}</p>

        <button
          type="button"
          disabled={atLimit}
          onClick={() => inputRef.current?.click()}
          className="mt-3.5 forma-action cursor-pointer rounded-full bg-surface px-4 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          选择文件
        </button>
      </div>

      {currentFiles.length > 0 && (
        <ul className="space-y-2" aria-label="已添加文件">
          {currentFiles.map((file) => (
            <li
              key={file.id}
              className="forma-pop-in flex items-center justify-between gap-3 rounded-2xl bg-bg px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-2">
                  {fileExt(file.name)}
                </span>
                <span className="truncate text-[13px] font-medium text-ink">
                  {file.name}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <span className="font-mono text-[11px] text-ink-3 tabular-nums">
                  {formatBytes(file.size)}
                </span>
                <button
                  type="button"
                  aria-label={`移除文件 ${file.name}`}
                  onClick={() => removeFile(file.id)}
                  className="grid h-6 w-6 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
