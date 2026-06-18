"use client";

import { FileImage, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";

interface FileInputProps {
  value: string | null;
  onChange: (value: string | null) => void;
  label?: string;
  disabled?: boolean;
  folder?: string | null;
}

export function FileInput({ value, onChange, label, disabled = false, folder }: FileInputProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

  async function handleUpload(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    if (folder) formData.append("folder", folder);

    try {
      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        onChange(data.data?.id || data.id);
        setFileName(file.name);
        if (file.type.startsWith("image/")) {
          setPreview(URL.createObjectURL(file));
        }
      }
    } catch {
      // silent
    } finally {
      setUploading(false);
    }
  }

  function handleRemove() {
    onChange(null);
    setPreview(null);
    setFileName(null);
  }

  const thumbnailUrl = value ? `${directusUrl}/assets/${value}?width=200&height=200&fit=cover` : null;

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      {value ? (
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
          {(preview || thumbnailUrl) && (
            <img
              src={preview || thumbnailUrl!}
              alt=""
              className="h-12 w-12 rounded-lg object-cover"
            />
          )}
          {!preview && !thumbnailUrl && (
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
              <FileImage size={20} className="text-gray-400" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm text-gray-700 dark:text-gray-300">
              {fileName || value}
            </p>
            <p className="text-xs text-gray-400">Arquivo selecionado</p>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={handleRemove}
              className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-6 text-sm text-gray-500 transition-colors hover:border-directus-purple hover:text-directus-purple disabled:opacity-50 dark:border-gray-600"
        >
          <Upload size={18} />
          {uploading ? "Enviando..." : "Selecionar arquivo"}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
        }}
      />
    </div>
  );
}
