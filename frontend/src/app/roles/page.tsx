"use client";

import { ArrowLeft, Plus, Shield, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Role {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  users: string[];
}

export default function RolesPage() {
  const { showToast } = useToast();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRoles() {
      try {
        const res = await fetch("/api/roles");
        if (res.ok) {
          setRoles(await res.json());
        } else {
          showToast("Erro ao carregar roles", "error");
        }
      } catch {
        showToast("Erro de conexão", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchRoles();
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Roles" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4 flex items-center justify-between">
            <Link href="/users" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple">
              <ArrowLeft size={14} />
              Voltar para Usuários
            </Link>
            <Link href="/roles/new">
              <Button>
                <Plus size={16} className="mr-1" />
                Nova Role
              </Button>
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="space-y-2">
              {roles.map((role) => (
                <Link
                  key={role.id}
                  href={`/roles/${role.id}`}
                  className="group flex items-center justify-between rounded-lg border border-gray-200 bg-white px-5 py-4 transition-all hover:border-directus-purple hover:shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:hover:border-directus-purple"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-directus-purple-light">
                      <Shield size={20} className="text-directus-purple" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">{role.name}</p>
                      {role.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">{role.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-400">
                    <Users size={14} />
                    {role.users?.length ?? 0}
                  </div>
                </Link>
              ))}

              {roles.length === 0 && (
                <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
                  <Shield size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
                  <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhuma role encontrada</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
