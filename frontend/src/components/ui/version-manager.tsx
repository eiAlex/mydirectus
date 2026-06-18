"use client";

import { Clock, GitBranch, Plus, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface Version {
  id: string;
  name: string;
  date_created: string;
  user_created: { first_name: string | null; last_name: string | null } | null;
  key: string;
}

interface VersionManagerProps {
  collection: string;
  itemId: string;
  onRestore?: (versionKey: string) => void;
}

export function VersionManager({ collection, itemId, onRestore }: VersionManagerProps) {
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchVersions = useCallback(async () => {
    try {
      const res = await fetch(`/api/versions?collection=${collection}&item=${itemId}`);
      if (res.ok) setVersions(await res.json());
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [collection, itemId]);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  async function createVersion() {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/versions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          collection,
          item: itemId,
          key: crypto.randomUUID(),
        }),
      });
      if (res.ok) {
        setNewName("");
        setShowCreate(false);
        fetchVersions();
      }
    } catch {
      // silent
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <GitBranch size={14} className="text-directus-purple" />
          <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200">Versões</h3>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="rounded p-1 text-gray-400 hover:text-directus-purple"
          title="Criar versão"
        >
          <Plus size={14} />
        </button>
      </div>

      {showCreate && (
        <div className="border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createVersion()}
            placeholder="Nome da versão..."
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            autoFocus
          />
          <div className="mt-2 flex gap-2">
            <button
              onClick={createVersion}
              disabled={creating || !newName.trim()}
              className="rounded-lg bg-directus-purple px-3 py-1 text-xs font-medium text-white hover:bg-directus-purple-dark disabled:opacity-50"
            >
              {creating ? "Criando..." : "Criar"}
            </button>
            <button
              onClick={() => setShowCreate(false)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="max-h-64 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-xs text-gray-400">Carregando...</div>
        ) : versions.length === 0 ? (
          <div className="p-4 text-center text-xs text-gray-400">Nenhuma versão salva</div>
        ) : (
          versions.map((version) => (
            <div
              key={version.id}
              className="flex items-center gap-3 border-b border-gray-100 px-4 py-2.5 last:border-0 dark:border-gray-700/50"
            >
              <Clock size={12} className="shrink-0 text-gray-400" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-gray-700 dark:text-gray-300">
                  {version.name}
                </p>
                <p className="text-[10px] text-gray-400">
                  {version.user_created?.first_name || "Sistema"} ·{" "}
                  {new Date(version.date_created).toLocaleString("pt-BR")}
                </p>
              </div>
              {onRestore && (
                <button
                  onClick={() => onRestore(version.key)}
                  className="shrink-0 rounded p-1 text-gray-400 hover:text-directus-purple"
                  title="Restaurar esta versão"
                >
                  <RotateCcw size={12} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
