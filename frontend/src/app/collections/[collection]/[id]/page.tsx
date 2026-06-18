"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, Copy, Link2, MoreHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { CommentSection } from "@/components/comments/comment-section";
import { FieldMeta } from "@/components/form/field-renderer";
import { ItemForm } from "@/components/form/item-form";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { RevisionList } from "@/components/revisions/revision-list";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormSkeleton } from "@/components/ui/skeleton";
import { ShareModal } from "@/components/ui/share-modal";
import { useToast } from "@/components/ui/toast";
import { VersionList } from "@/components/versions/version-list";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";

export default function EditItemPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const collection = params.collection as string;
  const id = params.id as string;

  const [fields, setFields] = useState<FieldMeta[]>([]);
  const [item, setItem] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [adjacentItems, setAdjacentItems] = useState<{ prev: string | null; next: string | null }>({ prev: null, next: null });
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useUnsavedChanges(dirty);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (dirty && !saving) {
          formRef.current?.requestSubmit();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dirty, saving]);

  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [fieldsRes, itemRes] = await Promise.all([
          fetch(`/api/fields/${collection}`),
          fetch(`/api/items/${collection}/${id}`),
        ]);

        if (fieldsRes.ok) setFields(await fieldsRes.json());
        else setFetchError("Não foi possível carregar os campos.");

        if (itemRes.ok) setItem(await itemRes.json());
        else if (itemRes.status === 404) setFetchError("Item não encontrado.");
        else setFetchError("Erro ao carregar o item.");
      } catch {
        setFetchError("Erro de conexão. Verifique se o servidor está acessível.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [collection, id]);

  useEffect(() => {
    async function fetchAdjacent() {
      try {
        const pkField = fields.find((f) => f.schema?.is_primary_key)?.field || "id";
        const [prevRes, nextRes] = await Promise.all([
          fetch(`/api/items/${collection}?filter[${pkField}][_lt]=${id}&sort=-${pkField}&limit=1&fields=${pkField}`),
          fetch(`/api/items/${collection}?filter[${pkField}][_gt]=${id}&sort=${pkField}&limit=1&fields=${pkField}`),
        ]);
        const prevData = prevRes.ok ? await prevRes.json() : null;
        const nextData = nextRes.ok ? await nextRes.json() : null;
        setAdjacentItems({
          prev: prevData?.data?.[0]?.[pkField] ? String(prevData.data[0][pkField]) : null,
          next: nextData?.data?.[0]?.[pkField] ? String(nextData.data[0][pkField]) : null,
        });
      } catch { /* skip */ }
    }
    if (fields.length > 0) fetchAdjacent();
  }, [collection, id, fields]);

  async function handleSubmit(values: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/items/${collection}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao atualizar item");
      }

      const updated = await res.json();
      setItem(updated);
      setDirty(false);
      showToast("Item atualizado com sucesso!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao atualizar item", "error");
      throw err;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/items/${collection}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Erro ao excluir", "error");
        return;
      }

      showToast("Item excluído com sucesso!");
      router.push(`/collections/${collection}`);
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  }

  async function handleDuplicate() {
    if (!item) return;
    setDuplicating(true);
    try {
      const pkField = fields.find((f) => f.schema?.is_primary_key);
      const duplicateData = { ...item };
      if (pkField) delete duplicateData[pkField.field];

      const res = await fetch(`/api/items/${collection}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(duplicateData),
      });

      if (res.ok) {
        const newItem = await res.json();
        showToast("Item duplicado!", "success");
        router.push(`/collections/${collection}/${newItem.id || newItem[pkField?.field || "id"]}`);
      } else {
        showToast("Erro ao duplicar item", "error");
      }
    } catch {
      showToast("Erro ao duplicar item", "error");
    } finally {
      setDuplicating(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={`Editar — ${collection}`} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {dirty && (
            <div className="mb-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-800 dark:bg-amber-900/20">
              <span className="text-sm text-amber-700 dark:text-amber-400">
                Alterações não salvas
              </span>
              <button
                onClick={() => formRef.current?.requestSubmit()}
                disabled={saving}
                className="text-sm font-medium text-amber-700 hover:underline dark:text-amber-400"
              >
                {saving ? "Salvando..." : "Salvar agora (Ctrl+S)"}
              </button>
            </div>
          )}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Link
                href={`/collections/${collection}`}
                className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple dark:text-gray-400 dark:hover:text-directus-purple"
              >
                <ArrowLeft size={14} />
                <span className="hidden sm:inline">Voltar para {collection}</span>
                <span className="sm:hidden">Voltar</span>
              </Link>
              <div className="flex items-center gap-1">
                <Link
                  href={adjacentItems.prev ? `/collections/${collection}/${adjacentItems.prev}` : "#"}
                  className={`rounded p-1 ${adjacentItems.prev ? "text-gray-400 hover:bg-gray-100 hover:text-directus-purple dark:hover:bg-gray-700" : "pointer-events-none text-gray-200 dark:text-gray-600"}`}
                  title="Item anterior"
                >
                  <ChevronLeft size={16} />
                </Link>
                <Link
                  href={adjacentItems.next ? `/collections/${collection}/${adjacentItems.next}` : "#"}
                  className={`rounded p-1 ${adjacentItems.next ? "text-gray-400 hover:bg-gray-100 hover:text-directus-purple dark:hover:bg-gray-700" : "pointer-events-none text-gray-200 dark:text-gray-600"}`}
                  title="Próximo item"
                >
                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => { if (dirty && !saving) formRef.current?.requestSubmit(); }}
                disabled={!dirty || saving}
                title="Ctrl+S"
              >
                {saving ? "Salvando..." : "Salvar"}
              </Button>
              <div className="relative">
                <button
                  onClick={() => setShowActionsMenu(!showActionsMenu)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-directus-purple dark:border-gray-700"
                >
                  <MoreHorizontal size={16} />
                </button>
                {showActionsMenu && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowActionsMenu(false)} />
                    <div className="absolute right-0 top-full z-40 mt-1 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                      <button
                        onClick={() => { setShowShareModal(true); setShowActionsMenu(false); }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        <Link2 size={14} />
                        Compartilhar
                      </button>
                      <button
                        onClick={() => { handleDuplicate(); setShowActionsMenu(false); }}
                        disabled={duplicating || !item}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        <Copy size={14} />
                        {duplicating ? "Duplicando..." : "Duplicar"}
                      </button>
                      <div className="my-1 border-t border-gray-100 dark:border-gray-700" />
                      <button
                        onClick={() => { setShowDeleteDialog(true); setShowActionsMenu(false); }}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 size={14} />
                        Excluir
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="mx-auto max-w-4xl">
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <FormSkeleton fields={6} />
              </div>
            </div>
          ) : fetchError ? (
            <div className="mx-auto max-w-2xl rounded-xl border-2 border-dashed border-red-200 p-12 text-center dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400">{fetchError}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-medium text-directus-purple hover:underline"
              >
                Tentar novamente
              </button>
            </div>
          ) : item ? (
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <ItemForm
                  fields={fields}
                  initialValues={item}
                  onSubmit={handleSubmit}
                  onDelete={() => setShowDeleteDialog(true)}
                  loading={saving}
                  onDirtyChange={setDirty}
                  formRef={formRef}
                  collection={collection}
                  itemId={id}
                />
              </div>
              <div className="space-y-4">
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                  <CommentSection collection={collection} item={id} />
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                  <VersionList collection={collection} item={id} />
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Revisões
                  </h3>
                  <RevisionList collection={collection} item={id} />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
              <p className="text-gray-500">Item não encontrado</p>
            </div>
          )}
        </main>
      </div>

      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Excluir item"
        description="Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        confirmVariant="danger"
        loading={deleting}
      />

      <ShareModal
        open={showShareModal}
        onClose={() => setShowShareModal(false)}
        collection={collection}
        itemId={id}
      />
    </div>
  );
}
