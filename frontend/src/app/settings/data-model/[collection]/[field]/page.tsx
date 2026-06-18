"use client";

import { ArrowLeft, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface FieldDetail {
  field: string;
  type: string;
  schema: {
    is_primary_key: boolean;
    is_nullable: boolean;
    has_auto_increment: boolean;
    default_value: unknown;
    max_length: number | null;
    is_unique: boolean;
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
    width: string | null;
  } | null;
}

export default function FieldDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const collection = params.collection as string;
  const fieldName = params.field as string;

  const [field, setField] = useState<FieldDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [metaInterface, setMetaInterface] = useState("");
  const [hidden, setHidden] = useState(false);
  const [required, setRequired] = useState(false);
  const [readonly, setReadonly] = useState(false);
  const [note, setNote] = useState("");
  const [width, setWidth] = useState("full");

  useEffect(() => {
    async function fetchField() {
      try {
        const res = await fetch(`/api/fields/${collection}`);
        if (res.ok) {
          const fields = await res.json();
          const found = fields.find((f: FieldDetail) => f.field === fieldName);
          if (found) {
            setField(found);
            setMetaInterface(found.meta?.interface || "");
            setHidden(found.meta?.hidden || false);
            setRequired(found.meta?.required || false);
            setReadonly(found.meta?.readonly || false);
            setNote(found.meta?.note || "");
            setWidth(found.meta?.width || "full");
          }
        }
      } catch {
        showToast("Erro ao carregar campo", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchField();
  }, [collection, fieldName]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/fields/${collection}/${fieldName}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meta: {
            interface: metaInterface || null,
            hidden,
            required,
            readonly,
            note: note || null,
            width,
          },
        }),
      });
      if (res.ok) {
        showToast("Campo atualizado!", "success");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao salvar", "error");
      }
    } catch {
      showToast("Erro ao salvar", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/fields/${collection}/${fieldName}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Campo excluído!", "success");
        router.push(`/settings/data-model/${collection}`);
      } else {
        showToast("Erro ao excluir campo", "error");
      }
    } catch {
      showToast("Erro ao excluir campo", "error");
    }
    setShowDelete(false);
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={`Campo: ${fieldName}`} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href={`/settings/data-model/${collection}`}
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para {collection}
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : field ? (
            <div className="mx-auto max-w-xl space-y-6">
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Informações do Schema
                </h2>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Nome</dt>
                    <dd className="font-mono text-gray-900 dark:text-gray-100">{field.field}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Tipo</dt>
                    <dd className="font-mono text-gray-900 dark:text-gray-100">{field.type}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Primary Key</dt>
                    <dd className="text-gray-900 dark:text-gray-100">{field.schema?.is_primary_key ? "Sim" : "Não"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Nullable</dt>
                    <dd className="text-gray-900 dark:text-gray-100">{field.schema?.is_nullable ? "Sim" : "Não"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Default</dt>
                    <dd className="font-mono text-gray-900 dark:text-gray-100">
                      {field.schema?.default_value != null ? String(field.schema.default_value) : "—"}
                    </dd>
                  </div>
                  {field.schema?.max_length && (
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Max Length</dt>
                      <dd className="text-gray-900 dark:text-gray-100">{field.schema.max_length}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Meta (Interface & Display)
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Interface</label>
                    <input
                      type="text"
                      value={metaInterface}
                      onChange={(e) => setMetaInterface(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nota</label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Texto de ajuda"
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Largura</label>
                    <select
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    >
                      <option value="full">Full</option>
                      <option value="half">Half</option>
                      <option value="half-left">Half Left</option>
                      <option value="half-right">Half Right</option>
                      <option value="fill">Fill</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="required"
                        checked={required}
                        onChange={(e) => setRequired(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                      />
                      <label htmlFor="required" className="text-sm text-gray-700 dark:text-gray-300">Obrigatório</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="hidden"
                        checked={hidden}
                        onChange={(e) => setHidden(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                      />
                      <label htmlFor="hidden" className="text-sm text-gray-700 dark:text-gray-300">Oculto</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="readonly"
                        checked={readonly}
                        onChange={(e) => setReadonly(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                      />
                      <label htmlFor="readonly" className="text-sm text-gray-700 dark:text-gray-300">Somente leitura</label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowDelete(true)}
                  className="flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  disabled={field.schema?.is_primary_key}
                >
                  <Trash2 size={14} />
                  Excluir Campo
                </button>
                <Button onClick={handleSave} disabled={saving}>
                  <Save size={14} className="mr-1" />
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Campo não encontrado.</p>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        title="Excluir Campo"
        description={`Tem certeza que deseja excluir o campo "${fieldName}"? Esta ação não pode ser desfeita e removerá todos os dados deste campo.`}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        confirmVariant="danger"
        confirmLabel="Excluir"
      />
    </div>
  );
}
