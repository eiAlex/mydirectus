"use client";

import { ArrowLeft, Plus, Shield, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Policy {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  admin_access: boolean;
  app_access: boolean;
  ip_access: string[] | null;
  enforce_tfa: boolean;
}

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Policy | null>(null);
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: "",
    description: "",
    admin_access: false,
    app_access: true,
    enforce_tfa: false,
  });

  useEffect(() => {
    fetchPolicies();
  }, []);

  async function fetchPolicies() {
    try {
      const res = await fetch("/api/policies");
      if (res.ok) setPolicies(await res.json());
    } catch {
      showToast("Erro ao carregar políticas", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!form.name.trim()) return;
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Policy criada!", "success");
        setShowCreate(false);
        setForm({ name: "", description: "", admin_access: false, app_access: true, enforce_tfa: false });
        fetchPolicies();
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao criar", "error");
      }
    } catch {
      showToast("Erro ao criar policy", "error");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/policies/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Policy excluída", "success");
        fetchPolicies();
      } else {
        showToast("Erro ao excluir", "error");
      }
    } catch {
      showToast("Erro ao excluir", "error");
    }
    setDeleteTarget(null);
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Access Policies" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <Link
                href="/settings"
                className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
              >
                <ArrowLeft size={14} />
                Configurações
              </Link>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">
                Políticas de Acesso
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Gerencie políticas que controlam o acesso de roles e usuários
              </p>
            </div>
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={16} className="mr-1" />
              Nova Policy
            </Button>
          </div>

          {loading ? (
            <Loading />
          ) : policies.length > 0 ? (
            <div className="space-y-2">
              {policies.map((policy) => (
                <div
                  key={policy.id}
                  className="group flex items-center justify-between rounded-lg border border-gray-200 bg-white px-5 py-4 transition-all hover:border-directus-purple/30 dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-directus-purple/10">
                      {policy.admin_access ? (
                        <ShieldCheck size={20} className="text-directus-purple" />
                      ) : (
                        <Shield size={20} className="text-directus-purple" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {policy.name}
                      </p>
                      {policy.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">{policy.description}</p>
                      )}
                      <div className="mt-1 flex items-center gap-2">
                        {policy.admin_access && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                            Admin
                          </span>
                        )}
                        {policy.app_access && (
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                            App
                          </span>
                        )}
                        {policy.enforce_tfa && (
                          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-medium text-purple-700">
                            2FA
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(policy)}
                    className="hidden rounded p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 group-hover:block"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Shield size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhuma policy criada</p>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Policies permitem definir regras granulares de acesso
              </p>
            </div>
          )}

          {/* Create Modal */}
          {showCreate && (
            <>
              <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setShowCreate(false)} />
              <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto border-l border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-6 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Nova Policy
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Nome *
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Nome da policy"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Descrição
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={3}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={form.admin_access}
                        onChange={(e) => setForm({ ...form, admin_access: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Acesso Admin</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={form.app_access}
                        onChange={(e) => setForm({ ...form, app_access: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Acesso ao App</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={form.enforce_tfa}
                        onChange={(e) => setForm({ ...form, enforce_tfa: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Exigir 2FA</span>
                    </label>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button onClick={handleCreate} disabled={!form.name.trim()}>
                      Criar Policy
                    </Button>
                    <Button variant="secondary" onClick={() => setShowCreate(false)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        title="Excluir Policy"
        description={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
        confirmLabel="Excluir"
        confirmVariant="danger"
      />
    </div>
  );
}
