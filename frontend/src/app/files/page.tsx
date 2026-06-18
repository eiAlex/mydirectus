"use client";

import { FolderPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { FileGrid } from "@/components/files/file-grid";
import { UploadZone } from "@/components/files/upload-zone";
import { FolderTree } from "@/components/files/folder-tree";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { SearchInput } from "@/components/ui/search-input";
import { useToast } from "@/components/ui/toast";

interface FileItem {
  id: string;
  title: string | null;
  filename_download: string;
  type: string;
  filesize: number;
  uploaded_on: string;
}

interface FolderItem {
  id: string;
  name: string;
  parent: string | null;
}

export default function FilesPage() {
  const { showToast } = useToast();

  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  const directusUrl =
    process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (currentFolder) params.set("folder", currentFolder);
      if (search) params.set("search", search);

      const res = await fetch(`/api/files?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.data || []);
      }
    } catch {
      showToast("Erro ao carregar dados", "error");
    } finally {
      setLoading(false);
    }
  }, [currentFolder, search]);

  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch("/api/folders");
      if (res.ok) setFolders(await res.json());
    } catch {
      showToast("Erro ao carregar dados", "error");
    }
  }, []);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newFolderName.trim(),
          parent: currentFolder || null,
        }),
      });
      if (res.ok) {
        showToast("Pasta criada!", "success");
        setNewFolderName("");
        setShowNewFolder(false);
        fetchFolders();
      } else {
        showToast("Erro ao criar pasta", "error");
      }
    } catch {
      showToast("Erro ao criar pasta", "error");
    }
  }

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Arquivos" />
        <div className="flex flex-1 overflow-hidden">
          <aside className="w-56 overflow-y-auto border-r border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-400">
                Pastas
              </p>
              <button
                onClick={() => setShowNewFolder(!showNewFolder)}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-directus-purple dark:hover:bg-gray-700"
                title="Nova pasta"
              >
                <FolderPlus size={14} />
              </button>
            </div>
            {showNewFolder && (
              <div className="mb-3 flex gap-1">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
                  placeholder="Nome da pasta"
                  className="w-full rounded border border-gray-300 px-2 py-1 text-xs focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  autoFocus
                />
              </div>
            )}
            <FolderTree
              folders={folders}
              currentFolder={currentFolder}
              onSelect={setCurrentFolder}
              onRename={async (folderId, newName) => {
                try {
                  const res = await fetch(`/api/folders/${folderId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: newName }),
                  });
                  if (res.ok) {
                    showToast("Pasta renomeada!", "success");
                    fetchFolders();
                  } else {
                    showToast("Erro ao renomear", "error");
                  }
                } catch {
                  showToast("Erro ao renomear", "error");
                }
              }}
              onDelete={async (folderId) => {
                try {
                  const res = await fetch(`/api/folders/${folderId}`, { method: "DELETE" });
                  if (res.ok) {
                    showToast("Pasta excluída!", "success");
                    if (currentFolder === folderId) setCurrentFolder(null);
                    fetchFolders();
                  } else {
                    showToast("Erro ao excluir pasta", "error");
                  }
                } catch {
                  showToast("Erro ao excluir pasta", "error");
                }
              }}
            />
          </aside>

          <main className="flex-1 overflow-y-auto p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="w-full max-w-xs">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Buscar arquivos..."
                />
              </div>
            </div>

            <div className="mb-6">
              <UploadZone
                folder={currentFolder}
                onUploadComplete={() => {
                  showToast("Upload concluído!");
                  fetchFiles();
                }}
              />
            </div>

            {loading ? (
              <Loading />
            ) : files.length > 0 ? (
              <FileGrid files={files} directusUrl={directusUrl} />
            ) : (
              <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400">Nenhum arquivo encontrado</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
