"use client";

import { ArrowLeft, Camera, Key, Shield } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface UserDetail {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  avatar: string | null;
  status: string;
  role: { id: string; name: string } | null;
  location: string | null;
  title: string | null;
  description: string | null;
  language: string | null;
  last_access: string | null;
  tfa_secret: string | null;
}

interface Role {
  id: string;
  name: string;
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [user, setUser] = useState<UserDetail | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [activity, setActivity] = useState<{ id: number; action: string; collection: string; item: string | null; timestamp: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    status: "active",
    role: "",
    title: "",
    location: "",
  });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

  useEffect(() => {
    async function fetchData() {
      try {
        const [userRes, rolesRes, actRes] = await Promise.all([
          fetch(`/api/users/${id}`),
          fetch("/api/roles"),
          fetch(`/api/activity?filter=${encodeURIComponent(JSON.stringify({ user: { _eq: id } }))}&limit=10&sort=-timestamp`),
        ]);
        if (userRes.ok) {
          const data = await userRes.json();
          setUser(data);
          setForm({
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            email: data.email || "",
            status: data.status || "active",
            role: data.role?.id || "",
            title: data.title || "",
            location: data.location || "",
          });
        }
        if (rolesRes.ok) setRoles(await rolesRes.json());
        if (actRes.ok) {
          const actData = await actRes.json();
          setActivity(actData.data || []);
        }
      } catch {
        showToast("Erro ao carregar dados do usuário", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Usuário atualizado!");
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
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Usuário excluído");
        router.push("/users");
      } else {
        showToast("Erro ao excluir", "error");
      }
    } finally {
      setShowDelete(false);
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await fetch("/api/files", { method: "POST", body: formData });
      if (uploadRes.ok) {
        const uploaded = await uploadRes.json();
        const avatarId = uploaded.id;
        const res = await fetch(`/api/users/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar: avatarId }),
        });
        if (res.ok) {
          setUser((prev) => prev ? { ...prev, avatar: avatarId } : prev);
          showToast("Avatar atualizado!", "success");
        }
      } else {
        showToast("Erro ao fazer upload", "error");
      }
    } catch {
      showToast("Erro ao fazer upload", "error");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handlePasswordReset() {
    if (!newPassword || newPassword.length < 8) {
      showToast("A senha deve ter pelo menos 8 caracteres", "error");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      if (res.ok) {
        showToast("Senha atualizada!", "success");
        setNewPassword("");
        setShowPasswordReset(false);
      } else {
        showToast("Erro ao atualizar senha", "error");
      }
    } catch {
      showToast("Erro ao atualizar senha", "error");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Editar Usuário" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4">
            <Link href="/users" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple">
              <ArrowLeft size={14} />
              Voltar para Usuários
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : user ? (
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-3">
            <form onSubmit={handleSave} className="lg:col-span-2 space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                  <input
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Sobrenome</label>
                  <input
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="">Sem role</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="active">Ativo</option>
                    <option value="suspended">Suspenso</option>
                    <option value="draft">Rascunho</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cargo</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Localização</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>

              <div className="flex gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
                <Button type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
                <Button type="button" variant="danger" onClick={() => setShowDelete(true)}>
                  Excluir Usuário
                </Button>
              </div>
            </form>

            <div className="space-y-4">
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-3 flex items-center gap-3">
                  <div className="relative group">
                    {user.avatar ? (
                      <img
                        src={`${directusUrl}/assets/${user.avatar}?width=80&height=80&fit=cover`}
                        alt="Avatar"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-directus-purple text-sm font-bold text-white">
                        {user.first_name?.[0] || "U"}
                      </div>
                    )}
                    <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                      <Camera size={14} className="text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                        disabled={uploadingAvatar}
                      />
                    </label>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {user.first_name} {user.last_name}
                    </p>
                    <Badge variant={user.status === "active" ? "success" : user.status === "suspended" ? "warning" : "default"}>
                      {user.status}
                    </Badge>
                  </div>
                </div>
                <dl className="space-y-2 text-sm">
                  {user.role && (
                    <div>
                      <dt className="text-xs text-gray-500 dark:text-gray-400">Role</dt>
                      <dd className="text-gray-700 dark:text-gray-300">{user.role.name}</dd>
                    </div>
                  )}
                  {user.last_access && (
                    <div>
                      <dt className="text-xs text-gray-500 dark:text-gray-400">Último acesso</dt>
                      <dd className="text-gray-700 dark:text-gray-300">
                        {new Date(user.last_access).toLocaleString("pt-BR")}
                      </dd>
                    </div>
                  )}
                  {user.tfa_secret && (
                    <div className="flex items-center gap-1">
                      <Shield size={12} className="text-green-500" />
                      <span className="text-xs text-green-600">2FA ativo</span>
                    </div>
                  )}
                </dl>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Key size={14} />
                  Segurança
                </h3>
                {showPasswordReset ? (
                  <div className="space-y-2">
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nova senha (mín. 8 caracteres)"
                      className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handlePasswordReset}
                        disabled={savingPassword}
                        className="rounded-lg bg-directus-purple px-3 py-1.5 text-xs font-medium text-white hover:bg-directus-purple/90 disabled:opacity-50"
                      >
                        {savingPassword ? "Salvando..." : "Definir Senha"}
                      </button>
                      <button
                        onClick={() => { setShowPasswordReset(false); setNewPassword(""); }}
                        className="rounded-lg px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowPasswordReset(true)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-left text-sm text-gray-600 hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-400"
                  >
                    Redefinir senha
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Atividade Recente
                </h3>
                <ActivityTimeline items={activity} />
              </div>
            </div>
            </div>
          ) : (
            <p className="text-gray-500">Usuário não encontrado</p>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Excluir usuário"
        description="Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        confirmVariant="danger"
      />
    </div>
  );
}
