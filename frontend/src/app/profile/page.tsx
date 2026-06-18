"use client";

import { Camera, KeyRound, Moon, Sun, User } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";
import { useTheme } from "@/hooks/use-theme";

interface ProfileData {
  first_name: string;
  last_name: string;
  email: string;
  language: string | null;
  title: string | null;
  description: string | null;
  avatar: string | null;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [form, setForm] = useState<ProfileData>({
    first_name: "",
    last_name: "",
    email: "",
    language: null,
    title: null,
    description: null,
    avatar: null,
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/me");
        if (res.ok) {
          const data = await res.json();
          setForm({
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            email: data.email || "",
            language: data.language,
            title: data.title,
            description: data.description,
            avatar: data.avatar,
          });
        } else {
          showToast("Erro ao carregar perfil", "error");
        }
      } catch {
        showToast("Erro de conexão", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Perfil atualizado!", "success");
      } else {
        showToast("Erro ao salvar perfil", "error");
      }
    } catch {
      showToast("Erro ao salvar perfil", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      showToast("Senhas não coincidem", "error");
      return;
    }
    if (passwordForm.new_password.length < 8) {
      showToast("Senha deve ter no mínimo 8 caracteres", "error");
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordForm.new_password }),
      });
      if (res.ok) {
        showToast("Senha alterada!", "success");
        setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
      } else {
        showToast("Erro ao alterar senha", "error");
      }
    } catch {
      showToast("Erro ao alterar senha", "error");
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Meu Perfil" />
        <main className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <Loading />
          ) : (
            <div className="mx-auto max-w-2xl space-y-6">
              {/* Profile form */}
              <form
                onSubmit={handleSaveProfile}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="relative">
                    {form.avatar ? (
                      <img
                        src={`/api/files/${form.avatar}?key=system-small-cover`}
                        alt="Avatar"
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-directus-purple text-xl font-bold text-white">
                        {form.first_name?.[0] ?? "U"}
                      </div>
                    )}
                    <label className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-gray-100 text-gray-600 hover:bg-gray-200 dark:border-gray-800 dark:bg-gray-700 dark:text-gray-300">
                      <Camera size={12} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingAvatar(true);
                          try {
                            const formData = new FormData();
                            formData.append("file", file);
                            const uploadRes = await fetch("/api/files", {
                              method: "POST",
                              body: formData,
                            });
                            if (uploadRes.ok) {
                              const uploadData = await uploadRes.json();
                              const avatarId = uploadData.id;
                              await fetch("/api/me", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ avatar: avatarId }),
                              });
                              setForm({ ...form, avatar: avatarId });
                              showToast("Avatar atualizado!", "success");
                            }
                          } catch {
                            showToast("Erro ao fazer upload", "error");
                          } finally {
                            setUploadingAvatar(false);
                          }
                        }}
                        disabled={uploadingAvatar}
                      />
                    </label>
                  </div>
                  <div>
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Informações Pessoais
                    </h2>
                    <p className="text-sm text-gray-500">{form.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Nome
                    </label>
                    <input
                      value={form.first_name}
                      onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Sobrenome
                    </label>
                    <input
                      value={form.last_name}
                      onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Título/Cargo
                  </label>
                  <input
                    value={form.title || ""}
                    onChange={(e) => setForm({ ...form, title: e.target.value || null })}
                    placeholder="Ex: Desenvolvedor Full Stack"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Descrição
                  </label>
                  <textarea
                    value={form.description || ""}
                    onChange={(e) => setForm({ ...form, description: e.target.value || null })}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div className="mt-5">
                  <Button type="submit" disabled={saving}>
                    <User size={14} />
                    {saving ? "Salvando..." : "Salvar Perfil"}
                  </Button>
                </div>
              </form>

              {/* Password form */}
              <form
                onSubmit={handleChangePassword}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h2 className="mb-4 text-lg font-medium text-gray-900 dark:text-gray-100">
                  Alterar Senha
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Nova Senha
                    </label>
                    <input
                      type="password"
                      value={passwordForm.new_password}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, new_password: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Mínimo 8 caracteres"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Confirmar Nova Senha
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirm_password}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirm_password: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Repita a nova senha"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <Button type="submit" disabled={changingPassword}>
                    <KeyRound size={14} />
                    {changingPassword ? "Alterando..." : "Alterar Senha"}
                  </Button>
                </div>
              </form>

              {/* Preferences */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-4 text-lg font-medium text-gray-900 dark:text-gray-100">
                  Preferências
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Tema
                    </label>
                    <div className="flex gap-2">
                      {([
                        { value: "light", label: "Claro", icon: Sun },
                        { value: "dark", label: "Escuro", icon: Moon },
                        { value: "system", label: "Sistema", icon: Sun },
                      ] as const).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setTheme(opt.value)}
                          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
                            theme === opt.value
                              ? "border-directus-purple bg-directus-purple/5 text-directus-purple"
                              : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400"
                          }`}
                        >
                          <opt.icon size={14} />
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Idioma
                    </label>
                    <select
                      value={form.language || ""}
                      onChange={(e) => {
                        const lang = e.target.value || null;
                        setForm({ ...form, language: lang });
                        localStorage.setItem("directus_locale", lang || "pt-BR");
                      }}
                      className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    >
                      <option value="">Padrão do sistema</option>
                      <option value="pt-BR">Português (Brasil)</option>
                      <option value="en-US">English</option>
                      <option value="es-ES">Español</option>
                      <option value="fr-FR">Français</option>
                      <option value="de-DE">Deutsch</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
