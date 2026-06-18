"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function CreateCollectionPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [collectionName, setCollectionName] = useState("");
  const [singleton, setSingleton] = useState(false);
  const [note, setNote] = useState("");
  const [icon, setIcon] = useState("box");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!collectionName.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: collectionName.trim(),
          meta: {
            icon,
            note: note || null,
            singleton,
          },
          schema: {},
          fields: [
            {
              field: "id",
              type: "integer",
              schema: { has_auto_increment: true, is_primary_key: true },
              meta: { hidden: true, readonly: true, interface: "input", special: null },
            },
          ],
        }),
      });

      if (res.ok) {
        showToast("Collection criada com sucesso!", "success");
        router.push("/settings/data-model");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao criar collection", "error");
      }
    } catch {
      showToast("Erro ao criar collection", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Nova Collection" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/settings/data-model"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Data Model
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Configuração da Collection
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nome da Collection *
                  </label>
                  <input
                    type="text"
                    value={collectionName}
                    onChange={(e) => setCollectionName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"))}
                    placeholder="ex: articles, products, events"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    required
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Apenas letras minúsculas, números e underscores
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nota / Descrição
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Descrição breve da collection"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Ícone
                  </label>
                  <input
                    type="text"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    placeholder="Nome do ícone Material"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="singleton"
                    checked={singleton}
                    onChange={(e) => setSingleton(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <label htmlFor="singleton" className="text-sm text-gray-700 dark:text-gray-300">
                    Singleton (collection com apenas um item)
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Primary Key
              </h3>
              <p className="text-sm text-gray-500">
                Um campo <code className="rounded bg-gray-100 px-1 dark:bg-gray-700">id</code> do tipo integer com auto-increment será criado automaticamente como chave primária.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <Link href="/settings/data-model">
                <Button variant="secondary" type="button">Cancelar</Button>
              </Link>
              <Button type="submit" disabled={saving || !collectionName.trim()}>
                {saving ? "Criando..." : "Criar Collection"}
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
