"use client";

import { ArrowLeft, Copy, ExternalLink, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface ShareDetail {
  id: string;
  name: string | null;
  collection: string;
  item: string;
  role: string | null;
  password: string | null;
  date_created: string;
  date_start: string | null;
  date_end: string | null;
  times_used: number;
  max_uses: number | null;
}

export default function ShareDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [share, setShare] = useState<ShareDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [maxUses, setMaxUses] = useState<number | null>(null);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");

  useEffect(() => {
    async function fetchShare() {
      try {
        const res = await fetch(`/api/shares/${id}`);
        if (res.ok) {
          const data = await res.json();
          setShare(data);
          setName(data.name || "");
          setPassword(data.password || "");
          setMaxUses(data.max_uses);
          setDateStart(data.date_start || "");
          setDateEnd(data.date_end || "");
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchShare();
  }, [id]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/shares/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || null,
          password: password || null,
          max_uses: maxUses,
          date_start: dateStart || null,
          date_end: dateEnd || null,
        }),
      });
      if (res.ok) {
        showToast("Share atualizado!", "success");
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
    try {
      const res = await fetch(`/api/shares/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Share excluído");
        router.push("/shares");
      } else {
        showToast("Erro ao excluir", "error");
      }
    } catch {
      showToast("Erro ao excluir", "error");
    }
  }

  async function copyLink() {
    const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";
    const url = `${directusUrl}/admin/shared/${id}`;
    await navigator.clipboard.writeText(url);
    showToast("Link copiado!");
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Detalhe do Share" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4">
            <Link
              href="/shares"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Shares
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : share ? (
            <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nome do share"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Senha (opcional)</label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Sem senha"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Início</label>
                    <input
                      type="datetime-local"
                      value={dateStart}
                      onChange={(e) => setDateStart(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fim</label>
                    <input
                      type="datetime-local"
                      value={dateEnd}
                      onChange={(e) => setDateEnd(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Máx. usos</label>
                  <input
                    type="number"
                    value={maxUses ?? ""}
                    onChange={(e) => setMaxUses(e.target.value ? Number(e.target.value) : null)}
                    placeholder="Sem limite"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSave} disabled={saving}>
                    <Save size={14} className="mr-1" />
                    {saving ? "Salvando..." : "Salvar"}
                  </Button>
                  <Button variant="secondary" onClick={copyLink}>
                    <Copy size={14} className="mr-1" />
                    Copiar Link
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Informações</h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Collection</dt>
                      <dd>
                        <Link href={`/collections/${share.collection}`} className="text-directus-purple hover:underline">
                          {share.collection}
                        </Link>
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Item</dt>
                      <dd>
                        <Link
                          href={`/collections/${share.collection}/${share.item}`}
                          className="inline-flex items-center gap-1 text-directus-purple hover:underline"
                        >
                          {share.item} <ExternalLink size={10} />
                        </Link>
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Usos</dt>
                      <dd className="text-gray-900 dark:text-gray-100">
                        {share.times_used}{share.max_uses ? ` / ${share.max_uses}` : ""}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Criado</dt>
                      <dd className="text-gray-900 dark:text-gray-100">
                        {new Date(share.date_created).toLocaleDateString("pt-BR")}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  onClick={() => setShowDelete(true)}
                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                >
                  <Trash2 size={14} />
                  Excluir Share
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
              <p className="text-gray-500">Share não encontrado</p>
            </div>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Excluir Share"
        description="Tem certeza que deseja excluir este share? O link deixará de funcionar."
        confirmLabel="Excluir"
        confirmVariant="danger"
      />
    </div>
  );
}
