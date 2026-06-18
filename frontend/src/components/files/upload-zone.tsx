"use client";

import { CheckCircle, File, Upload, X, XCircle } from "lucide-react";
import { useCallback, useRef, useState } from "react";

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

interface UploadZoneProps {
  folder?: string | null;
  onUploadComplete?: () => void;
}

export function UploadZone({ folder, onUploadComplete }: UploadZoneProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(fileList: FileList) {
    const newFiles: UploadFile[] = Array.from(fileList).map((file) => ({
      id: crypto.randomUUID(),
      file,
      progress: 0,
      status: "pending",
    }));
    setFiles((prev) => [...prev, ...newFiles]);
    newFiles.forEach(uploadFile);
  }

  const uploadFile = useCallback(async (uploadItem: UploadFile) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === uploadItem.id ? { ...f, status: "uploading" } : f)),
    );

    const formData = new FormData();
    formData.append("file", uploadItem.file);
    if (folder) formData.append("folder", folder);

    try {
      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadItem.id ? { ...f, status: "done", progress: 100 } : f,
          ),
        );
        onUploadComplete?.();
      } else {
        const data = await res.json().catch(() => ({}));
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadItem.id
              ? { ...f, status: "error", error: data.error || "Falha no upload" }
              : f,
          ),
        );
      }
    } catch {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadItem.id ? { ...f, status: "error", error: "Erro de rede" } : f,
        ),
      );
    }
  }, [folder, onUploadComplete]);

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }

  const doneCount = files.filter((f) => f.status === "done").length;
  const totalCount = files.length;

  return (
    <div className="space-y-3">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragging
            ? "border-directus-purple bg-directus-purple/5"
            : "border-gray-300 hover:border-directus-purple dark:border-gray-600"
        }`}
      >
        <Upload size={28} className={dragging ? "text-directus-purple" : "text-gray-400"} />
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {dragging ? "Solte os arquivos aqui" : "Arraste arquivos ou clique para selecionar"}
          </p>
          <p className="mt-1 text-xs text-gray-500">Qualquer tipo de arquivo</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={(e) => e.target.files && addFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{doneCount}/{totalCount} concluído(s)</span>
            {doneCount === totalCount && totalCount > 0 && (
              <button
                onClick={() => setFiles([])}
                className="text-directus-purple hover:underline"
              >
                Limpar lista
              </button>
            )}
          </div>
          {files.map((uploadFile) => (
            <div
              key={uploadFile.id}
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
            >
              <File size={16} className="shrink-0 text-gray-400" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm text-gray-700 dark:text-gray-300">
                  {uploadFile.file.name}
                </p>
                {uploadFile.status === "uploading" && (
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                    <div className="h-full animate-pulse rounded-full bg-directus-purple" style={{ width: "60%" }} />
                  </div>
                )}
                {uploadFile.status === "error" && (
                  <p className="text-xs text-red-500">{uploadFile.error}</p>
                )}
              </div>
              {uploadFile.status === "done" && (
                <CheckCircle size={16} className="shrink-0 text-green-500" />
              )}
              {uploadFile.status === "error" && (
                <XCircle size={16} className="shrink-0 text-red-500" />
              )}
              {(uploadFile.status === "done" || uploadFile.status === "error") && (
                <button
                  onClick={() => removeFile(uploadFile.id)}
                  className="shrink-0 rounded p-0.5 text-gray-400 hover:text-gray-600"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
