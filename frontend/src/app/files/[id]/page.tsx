"use client";

import { ArrowLeft, Download, RefreshCw, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ImageEditor } from "@/components/ui/image-editor";
import { Loading } from "@/components/ui/loading";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";

interface FileDetail {
  id: string;
  title: string | null;
  description: string | null;
  filename_download: string;
  type: string;
  filesize: number;
  width: number | null;
  height: number | null;
  uploaded_on: string;
  modified_on: string;
  uploaded_by: string;
  tags: string[] | null;
}

export default function FileDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [file, setFile] = useState<FileDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [replacing, setReplacing] = useState(false);

  const directusUrl =
    process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

  useEffect(() => {
    async function fetchFile() {
      try {
        const res = await fetch(`/api/files/${id}`);
        if (res.ok) {
          const data = await res.json();
          setFile(data);
          setTitle(data.title || "");
          setDescription(data.description || "");
          setTags(data.tags || []);
        }
      } catch {
        showToast("Erro ao carregar arquivo", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchFile();
  }, [id]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/files/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title || null, description: description || null, tags: tags.length > 0 ? tags : null }),
      });
      if (res.ok) {
        showToast("Arquivo atualizado!", "success");
      } else {
        showToast("Erro ao salvar", "error");
      }
    } catch {
      showToast("Erro ao salvar", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/files/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Arquivo excluído");
        router.push("/files");
      } else {
        showToast("Erro ao excluir", "error");
      }
    } finally {
      setDeleting(false);
      setShowDelete(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Detalhe do Arquivo" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4">
            <Link
              href="/files"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple dark:text-gray-400"
            >
              <ArrowLeft size={14} />
              Voltar para Arquivos
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : file ? (
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                  {file.type?.startsWith("image/") ? (
                    <Tabs
                      tabs={[
                        { id: "preview", label: "Pré-visualização" },
                        { id: "editor", label: "Editor" },
                      ]}
                    >
                      {(tab) =>
                        tab === "preview" ? (
                          <div className="flex items-center justify-center bg-gray-50 p-8 dark:bg-gray-900">
                            <img
                              src={`${directusUrl}/assets/${file.id}?width=600&fit=contain`}
                              alt={file.title || file.filename_download}
                              className="max-h-80 rounded object-contain"
                            />
                          </div>
                        ) : (
                          <div className="p-4">
                            <ImageEditor
                              src={`${directusUrl}/assets/${file.id}?width=800&fit=contain`}
                              alt={file.title || file.filename_download}
                            />
                          </div>
                        )
                      }
                    </Tabs>
                  ) : (
                    <div className="flex items-center justify-center bg-gray-50 p-8 dark:bg-gray-900">
                      {file.type?.startsWith("video/") ? (
                        <video
                          src={`${directusUrl}/assets/${file.id}`}
                          controls
                          className="max-h-80 rounded"
                        />
                      ) : (
                        <div className="py-12 text-center text-gray-400 dark:text-gray-400">
                          Pré-visualização não disponível
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-4 p-6">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Título</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={file.filename_download}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        placeholder="Descrição do arquivo"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tags</label>
                      <div className="flex flex-wrap gap-1.5 rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-700">
                        {tags.map((tag, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 rounded-full bg-directus-purple/10 px-2 py-0.5 text-xs font-medium text-directus-purple"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => setTags(tags.filter((_, j) => j !== i))}
                              className="ml-0.5 text-directus-purple/60 hover:text-directus-purple"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && tagInput.trim()) {
                              e.preventDefault();
                              if (!tags.includes(tagInput.trim())) {
                                setTags([...tags, tagInput.trim()]);
                              }
                              setTagInput("");
                            }
                          }}
                          placeholder={tags.length === 0 ? "Adicionar tags..." : ""}
                          className="min-w-[80px] flex-1 border-none bg-transparent text-xs outline-none dark:text-gray-100"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={handleSave} disabled={saving}>
                        <Save size={14} className="mr-1" />
                        {saving ? "Salvando..." : "Salvar"}
                      </Button>
                      <a
                        href={`${directusUrl}/assets/${file.id}?download`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="secondary">
                          <Download size={14} className="mr-1" />
                          Download
                        </Button>
                      </a>
                      <label className="cursor-pointer">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600">
                          <RefreshCw size={14} />
                          {replacing ? "Substituindo..." : "Substituir"}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={async (e) => {
                            const newFile = e.target.files?.[0];
                            if (!newFile) return;
                            setReplacing(true);
                            try {
                              const formData = new FormData();
                              formData.append("file", newFile);
                              const res = await fetch(`/api/files/${id}`, {
                                method: "PATCH",
                                body: formData,
                              });
                              if (res.ok) {
                                showToast("Arquivo substituído!", "success");
                                window.location.reload();
                              } else {
                                showToast("Erro ao substituir", "error");
                              }
                            } catch {
                              showToast("Erro ao substituir", "error");
                            } finally {
                              setReplacing(false);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Informações</h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-gray-500 dark:text-gray-400">Arquivo</dt>
                      <dd className="max-w-[150px] truncate font-mono text-xs text-gray-900 dark:text-gray-100">{file.filename_download}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500 dark:text-gray-400">Tipo</dt>
                      <dd className="text-gray-900 dark:text-gray-100">{file.type}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500 dark:text-gray-400">Tamanho</dt>
                      <dd className="text-gray-900 dark:text-gray-100">{formatFileSize(file.filesize)}</dd>
                    </div>
                    {file.width && file.height && (
                      <div className="flex justify-between">
                        <dt className="text-gray-500 dark:text-gray-400">Dimensões</dt>
                        <dd className="text-gray-900 dark:text-gray-100">{file.width} × {file.height}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-gray-500 dark:text-gray-400">Upload</dt>
                      <dd className="text-gray-900 dark:text-gray-100">
                        {new Date(file.uploaded_on).toLocaleDateString("pt-BR")}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  onClick={() => setShowDelete(true)}
                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                >
                  <Trash2 size={14} />
                  Excluir Arquivo
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">Arquivo não encontrado</p>
            </div>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Excluir arquivo"
        description="Tem certeza que deseja excluir este arquivo? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}
