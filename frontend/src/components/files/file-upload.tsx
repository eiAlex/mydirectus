"use client";

import { Upload } from "lucide-react";
import { useCallback, useState } from "react";

interface FileUploadProps {
  folder?: string | null;
  onUploadComplete: () => void;
  onError: (message: string) => void;
}

export function FileUpload({ folder, onUploadComplete, onError }: FileUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = useCallback(
    async (files: FileList) => {
      setUploading(true);
      try {
        for (const file of Array.from(files)) {
          const formData = new FormData();
          formData.append("file", file);
          if (folder) formData.append("folder", folder);

          const res = await fetch("/api/files", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const data = await res.json();
            onError(data.error || `Falha ao enviar ${file.name}`);
            return;
          }
        }
        onUploadComplete();
      } finally {
        setUploading(false);
      }
    },
    [folder, onUploadComplete, onError]
  );

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        dragging
          ? "border-directus-purple bg-directus-purple-light"
          : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <Upload
        size={32}
        className={`mx-auto ${dragging ? "text-directus-purple" : "text-gray-400"}`}
      />
      <p className="mt-2 text-sm text-gray-600">
        {uploading
          ? "Enviando..."
          : "Arraste arquivos aqui ou clique para selecionar"}
      </p>
      <input
        type="file"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleUpload(e.target.files);
          }
        }}
        className="absolute inset-0 cursor-pointer opacity-0"
        disabled={uploading}
      />
    </div>
  );
}
