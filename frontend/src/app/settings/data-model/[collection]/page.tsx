"use client";

import { ArrowLeft, ChevronDown, ChevronUp, Copy, Hash, Key, Plus, Settings2, Trash2, Type } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Field {
  field: string;
  type: string;
  schema: {
    is_primary_key: boolean;
    is_nullable: boolean;
    has_auto_increment: boolean;
    default_value: unknown;
    max_length: number | null;
  } | null;
  meta: {
    interface: string | null;
    display: string | null;
    hidden: boolean;
    required: boolean;
    readonly: boolean;
    note: string | null;
    sort: number | null;
    special: string[] | null;
    group: string | null;
  } | null;
}

const typeIcons: Record<string, typeof Type> = {
  string: Type,
  integer: Hash,
  uuid: Key,
};

export default function CollectionFieldsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const collection = params.collection as string;

  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [collectionMeta, setCollectionMeta] = useState({ singleton: false, hidden: false, note: "" });

  async function handleMoveField(index: number, direction: "up" | "down") {
    const newFields = [...fields];
    const swapIdx = direction === "up" ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= newFields.length) return;
    [newFields[index], newFields[swapIdx]] = [newFields[swapIdx], newFields[index]];
    setFields(newFields);
    try {
      await fetch(`/api/fields/${collection}/${newFields[index].field}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meta: { sort: index + 1 } }),
      });
      await fetch(`/api/fields/${collection}/${newFields[swapIdx].field}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meta: { sort: swapIdx + 1 } }),
      });
    } catch {
      showToast("Erro ao reordenar", "error");
    }
  }

  async function handleSaveCollectionSettings() {
    try {
      const res = await fetch(`/api/collections/${collection}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meta: collectionMeta }),
      });
      if (res.ok) {
        showToast("Configurações salvas!", "success");
        setShowSettings(false);
      } else {
        showToast("Erro ao salvar", "error");
      }
    } catch {
      showToast("Erro ao salvar", "error");
    }
  }

  useEffect(() => {
    async function fetchFields() {
      try {
        const res = await fetch(`/api/fields/${collection}`);
        if (res.ok) setFields(await res.json());
      } catch {
        showToast("Erro ao carregar campos", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchFields();
  }, [collection]);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={`Fields — ${collection}`} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4 flex items-center justify-between">
            <Link
              href="/settings/data-model"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Data Model
            </Link>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-directus-purple dark:border-gray-700"
                title="Configurações da collection"
              >
                <Settings2 size={16} />
              </button>
              <Link href={`/settings/data-model/${collection}/new-field`}>
                <Button>
                  <Plus size={16} className="mr-1" />
                  Novo Campo
                </Button>
              </Link>
            </div>
          </div>

          {showSettings && (
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Configurações da Collection</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={collectionMeta.singleton}
                    onChange={(e) => setCollectionMeta({ ...collectionMeta, singleton: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple"
                  />
                  <label className="text-sm text-gray-700 dark:text-gray-300">Singleton</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={collectionMeta.hidden}
                    onChange={(e) => setCollectionMeta({ ...collectionMeta, hidden: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple"
                  />
                  <label className="text-sm text-gray-700 dark:text-gray-300">Oculta</label>
                </div>
                <div>
                  <input
                    type="text"
                    value={collectionMeta.note}
                    onChange={(e) => setCollectionMeta({ ...collectionMeta, note: e.target.value })}
                    placeholder="Nota/descrição"
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <Button onClick={handleSaveCollectionSettings}>Salvar</Button>
              </div>
            </div>
          )}

          {loading ? (
            <Loading />
          ) : (
            <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="w-10 px-2 py-3"></th>
                    <th className="px-4 py-3 font-medium text-gray-600">Campo</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Tipo</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Interface</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Propriedades</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, idx) => (
                    <tr
                      key={field.field}
                      className="border-b border-gray-50 transition-colors hover:bg-gray-50"
                    >
                      <td className="px-2 py-3">
                        <div className="flex flex-col items-center">
                          <button
                            onClick={() => handleMoveField(idx, "up")}
                            disabled={idx === 0}
                            className="rounded p-0.5 text-gray-300 hover:text-directus-purple disabled:opacity-30"
                          >
                            <ChevronUp size={12} />
                          </button>
                          <button
                            onClick={() => handleMoveField(idx, "down")}
                            disabled={idx === fields.length - 1}
                            className="rounded p-0.5 text-gray-300 hover:text-directus-purple disabled:opacity-30"
                          >
                            <ChevronDown size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/settings/data-model/${collection}/${field.field}`}
                          className="flex items-center gap-2 font-medium text-directus-purple hover:underline"
                        >
                          {field.schema?.is_primary_key && (
                            <Key size={14} className="text-amber-500" />
                          )}
                          {field.field}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">
                          {field.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {field.meta?.interface || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {field.schema?.is_primary_key && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">PK</span>
                          )}
                          {field.meta?.required && (
                            <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-600">Required</span>
                          )}
                          {field.schema?.is_nullable && (
                            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">Nullable</span>
                          )}
                          {field.meta?.hidden && (
                            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">Hidden</span>
                          )}
                          {field.meta?.readonly && (
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-600">Readonly</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!collection.startsWith("directus_") && (
              <div className="flex justify-end gap-3">
                <button
                  onClick={async () => {
                    const newName = prompt("Nome da nova collection:", `${collection}_copy`);
                    if (!newName) return;
                    setDuplicating(true);
                    try {
                      const createRes = await fetch("/api/collections", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ collection: newName, meta: { icon: "content_copy" }, schema: {} }),
                      });
                      if (!createRes.ok) {
                        showToast("Erro ao criar collection", "error");
                        return;
                      }
                      const nonPkFields = fields.filter((f) => !f.schema?.is_primary_key && !f.schema?.has_auto_increment);
                      for (const field of nonPkFields) {
                        await fetch(`/api/fields/${newName}`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            field: field.field,
                            type: field.type,
                            schema: { is_nullable: field.schema?.is_nullable ?? true },
                            meta: { interface: field.meta?.interface, required: field.meta?.required, hidden: field.meta?.hidden },
                          }),
                        });
                      }
                      showToast(`Collection "${newName}" criada com ${nonPkFields.length} campos!`, "success");
                      router.push(`/settings/data-model/${newName}`);
                    } catch {
                      showToast("Erro ao duplicar", "error");
                    } finally {
                      setDuplicating(false);
                    }
                  }}
                  disabled={duplicating}
                  className="flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-directus-purple hover:bg-directus-purple/5 disabled:opacity-50"
                >
                  <Copy size={14} />
                  {duplicating ? "Duplicando..." : "Duplicar Collection"}
                </button>
                <button
                  onClick={() => setShowDelete(true)}
                  className="flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 size={14} />
                  Excluir Collection
                </button>
              </div>
            )}
            </div>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        title="Excluir Collection"
        description={`Tem certeza que deseja excluir a collection "${collection}"? Todos os dados serão perdidos permanentemente.`}
        onClose={() => setShowDelete(false)}
        onConfirm={async () => {
          try {
            const res = await fetch(`/api/collections/${collection}`, { method: "DELETE" });
            if (res.ok) {
              showToast("Collection excluída!", "success");
              router.push("/settings/data-model");
            } else {
              showToast("Erro ao excluir collection", "error");
            }
          } catch {
            showToast("Erro ao excluir collection", "error");
          }
          setShowDelete(false);
        }}
        confirmVariant="danger"
        confirmLabel="Excluir"
      />
    </div>
  );
}
