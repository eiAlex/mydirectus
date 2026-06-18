"use client";

import { ArrowLeft, Plus, Save } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FieldMeta } from "@/components/form/field-renderer";
import { ItemForm } from "@/components/form/item-form";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { FormSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

export default function NewItemPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const collection = params.collection as string;

  const [fields, setFields] = useState<FieldMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveAndNew, setSaveAndNew] = useState(false);
  const [createdCount, setCreatedCount] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  const [fieldError, setFieldError] = useState(false);

  useEffect(() => {
    async function fetchFields() {
      try {
        const res = await fetch(`/api/fields/${collection}`);
        if (res.ok) {
          setFields(await res.json());
        } else {
          setFieldError(true);
        }
      } catch {
        setFieldError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchFields();
  }, [collection]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (!saving) formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [saving]);

  async function handleSubmit(values: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/items/${collection}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao criar item");
      }

      const newItem = await res.json();
      setCreatedCount((c) => c + 1);

      if (saveAndNew) {
        showToast("Item criado! Formulário limpo para o próximo.", "success");
        setSaveAndNew(false);
        router.refresh();
      } else {
        showToast("Item criado com sucesso!", "success");
        const pkField = fields.find((f) => f.schema?.is_primary_key)?.field || "id";
        const newId = newItem[pkField] || newItem.id;
        if (newId) {
          router.push(`/collections/${collection}/${newId}`);
        } else {
          router.push(`/collections/${collection}`);
        }
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao criar item", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={`Novo — ${collection}`} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href={`/collections/${collection}`}
                className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
              >
                <ArrowLeft size={14} />
                Voltar para {collection}
              </Link>
              {createdCount > 0 && (
                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  {createdCount} criado{createdCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => { setSaveAndNew(true); formRef.current?.requestSubmit(); }}
                disabled={saving}
              >
                <Plus size={14} className="mr-1" />
                Salvar e Criar Outro
              </Button>
              <Button
                onClick={() => formRef.current?.requestSubmit()}
                disabled={saving}
              >
                <Save size={14} className="mr-1" />
                {saving ? "Criando..." : "Criar Item"}
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <FormSkeleton fields={5} />
            </div>
          ) : fieldError ? (
            <div className="mx-auto max-w-2xl rounded-xl border-2 border-dashed border-red-200 p-12 text-center dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400">
                Não foi possível carregar os campos da collection &ldquo;{collection}&rdquo;.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-medium text-directus-purple hover:underline"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <ItemForm
                fields={fields}
                onSubmit={handleSubmit}
                isNew
                loading={saving}
                formRef={formRef}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
