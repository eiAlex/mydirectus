"use client";

import { ChevronRight, Folder, FolderOpen, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

interface FolderItem {
  id: string;
  name: string;
  parent: string | null;
}

interface FolderTreeProps {
  folders: FolderItem[];
  currentFolder: string | null;
  onSelect: (folderId: string | null) => void;
  onRename?: (folderId: string, newName: string) => void;
  onDelete?: (folderId: string) => void;
}

export function FolderTree({ folders, currentFolder, onSelect, onRename, onDelete }: FolderTreeProps) {
  const rootFolders = folders.filter((f) => !f.parent);

  return (
    <div className="space-y-0.5">
      <button
        onClick={() => onSelect(null)}
        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
          currentFolder === null
            ? "bg-directus-purple-light text-directus-purple font-medium"
            : "text-gray-600 hover:bg-gray-100"
        }`}
      >
        <FolderOpen size={16} />
        Todos os Arquivos
      </button>
      {rootFolders.map((folder) => (
        <FolderNode
          key={folder.id}
          folder={folder}
          folders={folders}
          currentFolder={currentFolder}
          onSelect={onSelect}
          onRename={onRename}
          onDelete={onDelete}
          depth={0}
        />
      ))}
    </div>
  );
}

function FolderNode({
  folder,
  folders,
  currentFolder,
  onSelect,
  onRename,
  onDelete,
  depth,
}: {
  folder: FolderItem;
  folders: FolderItem[];
  currentFolder: string | null;
  onSelect: (id: string | null) => void;
  onRename?: (folderId: string, newName: string) => void;
  onDelete?: (folderId: string) => void;
  depth: number;
}) {
  const children = folders.filter((f) => f.parent === folder.id);
  const isActive = currentFolder === folder.id;
  const [showMenu, setShowMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(folder.name);

  function handleRename() {
    if (newName.trim() && newName !== folder.name && onRename) {
      onRename(folder.id, newName.trim());
    }
    setRenaming(false);
  }

  return (
    <div>
      <div className="group relative">
        {renaming ? (
          <div className="flex items-center gap-1 px-3 py-1" style={{ paddingLeft: `${(depth + 1) * 12 + 12}px` }}>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setRenaming(false); }}
              autoFocus
              className="w-full rounded border border-directus-purple px-1.5 py-0.5 text-xs focus:outline-none"
            />
          </div>
        ) : (
          <button
            onClick={() => onSelect(folder.id)}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              isActive
                ? "bg-directus-purple-light text-directus-purple font-medium"
                : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
            }`}
            style={{ paddingLeft: `${(depth + 1) * 12 + 12}px` }}
          >
            {children.length > 0 && <ChevronRight size={12} className="shrink-0" />}
            <Folder size={16} className="shrink-0" />
            <span className="flex-1 truncate text-left">{folder.name}</span>
          </button>
        )}

        {!renaming && (onRename || onDelete) && (
          <div className="absolute right-1 top-1/2 -translate-y-1/2">
            <button
              onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
              className="hidden rounded p-0.5 text-gray-400 hover:text-gray-600 group-hover:block dark:hover:text-gray-300"
            >
              <MoreHorizontal size={12} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full z-20 mt-1 w-32 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                  {onRename && (
                    <button
                      onClick={() => { setShowMenu(false); setRenaming(true); }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      <Pencil size={11} />
                      Renomear
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => { setShowMenu(false); onDelete(folder.id); }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={11} />
                      Excluir
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      {children.map((child) => (
        <FolderNode
          key={child.id}
          folder={child}
          folders={folders}
          currentFolder={currentFolder}
          onSelect={onSelect}
          onRename={onRename}
          onDelete={onDelete}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}
