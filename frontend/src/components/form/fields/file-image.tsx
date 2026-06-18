"use client";

import { Image, Trash2, Upload } from "lucide-react";
import { useState } from "react";

interface FileImageProps {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

const DIRECTUS_URL =
  process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

export function FileImage({
  label,
  value,
  onChange,
  disabled,
}: FileImageProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        onChange(data.id);
      } else {
        setError("Erro no upload");
      }
    } catch {
      setError("Falha na conexão");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const imageUrl = value ? `${DIRECTUS_URL}/assets/${value}?width=200&height=200&fit=cover` : null;

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      {error && (
        <p className="mb-1 text-xs text-red-500">{error}</p>
      )}
      {value ? (
        <div className="relative inline-block">
          {imageUrl && (
            <img
              src={imageUrl}
              alt={label}
              className="h-32 w-32 rounded-lg border border-gray-200 object-cover dark:border-gray-600"
            />
          )}
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white shadow hover:bg-red-600"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      ) : (
        <label
          className={`flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 transition-colors hover:border-directus-purple hover:bg-directus-purple/5 dark:border-gray-600 dark:hover:border-directus-purple ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        >
          {uploading ? (
            <span className="text-xs text-gray-400">Enviando...</span>
          ) : (
            <>
              <Image size={24} className="mb-1 text-gray-400" />
              <span className="text-xs text-gray-400">Upload</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={disabled || uploading}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
