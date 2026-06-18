"use client";

import { Upload } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { useToast } from "@/components/ui/toast";

export function GlobalDropZone() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer?.types.includes("Files")) {
      setDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    if (e.relatedTarget === null || !(e.currentTarget as Node)?.contains(e.relatedTarget as Node)) {
      setDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    async (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);

      const files = e.dataTransfer?.files;
      if (!files || files.length === 0) return;

      setUploading(true);
      let successCount = 0;

      for (const file of Array.from(files)) {
        try {
          const formData = new FormData();
          formData.append("file", file);

          const res = await fetch("/api/files", {
            method: "POST",
            body: formData,
          });

          if (res.ok) successCount++;
        } catch {
          // continue with next file
        }
      }

      setUploading(false);

      if (successCount > 0) {
        showToast(
          `${successCount} arquivo(s) enviado(s) com sucesso!`,
          "success",
        );
      } else {
        showToast("Erro ao enviar arquivo(s)", "error");
      }
    },
    [showToast],
  );

  useEffect(() => {
    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("dragleave", handleDragLeave);
    document.addEventListener("drop", handleDrop);

    return () => {
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("dragleave", handleDragLeave);
      document.removeEventListener("drop", handleDrop);
    };
  }, [handleDragOver, handleDragLeave, handleDrop]);

  if (!dragging && !uploading) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-directus-purple/10 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-directus-purple bg-white p-12 shadow-2xl dark:bg-gray-800">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-directus-purple/10">
          <Upload size={32} className="text-directus-purple" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {uploading ? "Enviando..." : "Solte para fazer upload"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {uploading
              ? "Aguarde enquanto seus arquivos são enviados"
              : "Os arquivos serão salvos na biblioteca de mídia"}
          </p>
        </div>
      </div>
    </div>
  );
}
