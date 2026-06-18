"use client";

import { Check, GitBranch, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { useToast } from "@/components/ui/toast";

interface Version {
  id: string;
  name: string;
  key: string;
  collection: string;
  item: string;
  date_created: string;
  user_created: { first_name: string | null; last_name: string | null } | null;
}

export function VersionList({
  collection,
  item,
}: {
  collection: string;
  item: string;
}) {
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [versionName, setVersionName] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    fetchVersions();
  }, [collection, item]);

  async function fetchVersions() {
    try {
      const res = await fetch(
        `/api/versions?collection=${collection}&item=${item}`,
      );
      if (res.ok) setVersions(await res.json());
    } catch {
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!versionName.trim()) return;
    setCreating(true);
    try {
      const key = versionName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      const res = await fetch("/api/versions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: versionName,
          key,
          collection,
          item,
        }),
      });
      if (res.ok) {
        showToast("Versão criada!", "success");
        setVersionName("");
        fetchVersions();
      } else {
        showToast("Erro ao criar versão", "error");
      }
    } catch {
      showToast("Erro ao criar versão", "error");
    } finally {
      setCreating(false);
    }
  }

  async function handlePromote(versionId: string) {
    try {
      const res = await fetch(`/api/versions/${versionId}/promote`, {
        method: "POST",
      });
      if (res.ok) {
        showToast("Versão promovida!", "success");
      } else {
        showToast("Erro ao promover versão", "error");
      }
    } catch {
      showToast("Erro ao promover versão", "error");
    }
  }

  async function handleDelete(versionId: string) {
    try {
      const res = await fetch(`/api/versions/${versionId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Versão excluída", "success");
        fetchVersions();
      } else {
        showToast("Erro ao excluir versão", "error");
      }
    } catch {
      showToast("Erro ao excluir versão", "error");
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (loading) {
    return <p className="text-xs text-gray-400">Carregando versões...</p>;
  }

  return (
    <div>
      <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
        <GitBranch size={14} />
        Versões
      </h3>

      {/* Create form */}
      <div className="mb-3 flex gap-1.5">
        <input
          type="text"
          value={versionName}
          onChange={(e) => setVersionName(e.target.value)}
          placeholder="Nome da versão..."
          className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs focus:border-directus-purple focus:outline-none"
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        />
        <button
          onClick={handleCreate}
          disabled={creating || !versionName.trim()}
          className="rounded bg-directus-purple px-2 py-1 text-xs text-white hover:bg-directus-purple-dark disabled:opacity-50"
        >
          <Plus size={12} />
        </button>
      </div>

      {/* List */}
      {versions.length > 0 ? (
        <div className="space-y-1.5">
          {versions.map((v) => (
            <div
              key={v.id}
              className="group rounded bg-gray-50 px-2.5 py-1.5 dark:bg-gray-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {v.name}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handlePromote(v.id)}
                    className="hidden rounded p-0.5 text-gray-400 hover:text-green-600 group-hover:inline-block"
                    title="Promover esta versão"
                  >
                    <Check size={11} />
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="hidden rounded p-0.5 text-gray-400 hover:text-red-600 group-hover:inline-block"
                    title="Excluir versão"
                  >
                    <Trash2 size={11} />
                  </button>
                  <span className="text-[10px] text-gray-400">
                    {formatDate(v.date_created)}
                  </span>
                </div>
              </div>
              <span className="text-[10px] text-gray-400">
                {v.user_created?.first_name || "Sistema"} · {v.key}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-xs text-gray-400">Nenhuma versão</p>
      )}
    </div>
  );
}
