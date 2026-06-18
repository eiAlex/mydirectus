"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Permission, PermissionGrid } from "@/components/permissions/permission-grid";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface RoleDetail {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  admin_access: boolean;
  app_access: boolean;
}


export default function RoleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [role, setRole] = useState<RoleDetail | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [collections, setCollections] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    admin_access: false,
    app_access: true,
  });

  useEffect(() => {
    async function fetchRole() {
      try {
        const [roleRes, permRes, colRes] = await Promise.all([
          fetch(`/api/roles/${id}`),
          fetch(`/api/permissions?role=${id}`),
          fetch("/api/collections"),
        ]);
        if (roleRes.ok) {
          const data = await roleRes.json();
          setRole(data);
          setForm({
            name: data.name || "",
            description: data.description || "",
            admin_access: data.admin_access || false,
            app_access: data.app_access ?? true,
          });
        }
        if (permRes.ok) {
          setPermissions(await permRes.json());
        }
        if (colRes.ok) {
          const colData = await colRes.json();
          setCollections(
            colData
              .filter((c: { collection: string }) => !c.collection.startsWith("directus_"))
              .map((c: { collection: string }) => c.collection),
          );
        }
      } catch {
        showToast("Erro ao carregar role", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchRole();
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/roles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Role atualizada!");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao salvar", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/roles/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Role excluída");
        router.push("/roles");
      } else {
        showToast("Erro ao excluir", "error");
      }
    } finally {
      setShowDelete(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Editar Role" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4">
            <Link href="/roles" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple">
              <ArrowLeft size={14} />
              Voltar para Roles
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : role ? (
            <div className="mx-auto max-w-3xl space-y-6">
            <form onSubmit={handleSave} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Acesso Admin</label>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.admin_access}
                    onClick={() => setForm({ ...form, admin_access: !form.admin_access })}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors ${form.admin_access ? "bg-directus-purple" : "bg-gray-200 dark:bg-gray-600"}`}
                  >
                    <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${form.admin_access ? "translate-x-5" : "translate-x-0"}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Acesso ao App</label>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.app_access}
                    onClick={() => setForm({ ...form, app_access: !form.app_access })}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors ${form.app_access ? "bg-directus-purple" : "bg-gray-200 dark:bg-gray-600"}`}
                  >
                    <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${form.app_access ? "translate-x-5" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
                <Button type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
                <Button type="button" variant="danger" onClick={() => setShowDelete(true)}>
                  Excluir Role
                </Button>
              </div>
            </form>

            {/* Permissions grid */}
            {!form.admin_access && collections.length > 0 && (
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Permissões ({permissions.length})
                </h3>
                <PermissionGrid
                  roleId={id}
                  permissions={permissions}
                  collections={collections}
                  onChange={setPermissions}
                />
              </div>
            )}

            {form.admin_access && (
              <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
                Roles com acesso admin possuem permissão total em todas as collections.
              </div>
            )}
            </div>
          ) : (
            <p className="text-gray-500">Role não encontrada</p>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Excluir role"
        description="Tem certeza? Todos os usuários serão desassociados desta role."
        confirmLabel="Excluir"
        confirmVariant="danger"
      />
    </div>
  );
}
