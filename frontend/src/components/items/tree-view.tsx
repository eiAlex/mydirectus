"use client";

import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

interface TreeItem {
  id: string;
  label: string;
  parentId: string | null;
  children?: TreeItem[];
}

interface TreeViewProps {
  items: Record<string, unknown>[];
  collection: string;
  primaryKeyField: string;
  labelField: string;
  parentField: string;
}

export function TreeView({
  items,
  collection,
  primaryKeyField,
  labelField,
  parentField,
}: TreeViewProps) {
  const buildTree = useCallback((): TreeItem[] => {
    const map = new Map<string, TreeItem>();
    const roots: TreeItem[] = [];

    for (const item of items) {
      const id = String(item[primaryKeyField]);
      const label = String(item[labelField] || id);
      const parentId = item[parentField] ? String(item[parentField]) : null;
      map.set(id, { id, label, parentId, children: [] });
    }

    for (const node of map.values()) {
      if (node.parentId && map.has(node.parentId)) {
        map.get(node.parentId)!.children!.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }, [items, primaryKeyField, labelField, parentField]);

  const tree = buildTree();

  if (tree.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400">Nenhum item encontrado</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="space-y-0.5">
        {tree.map((node) => (
          <TreeNode key={node.id} node={node} collection={collection} depth={0} />
        ))}
      </div>
    </div>
  );
}

function TreeNode({
  node,
  collection,
  depth,
}: {
  node: TreeItem;
  collection: string;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className="group flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-700"
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex h-5 w-5 items-center justify-center rounded text-gray-400 hover:text-gray-600 dark:text-gray-500"
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className="flex h-5 w-5 items-center justify-center text-gray-300 dark:text-gray-600">
            <FileText size={12} />
          </span>
        )}
        <Link
          href={`/collections/${collection}/${node.id}`}
          className="flex-1 text-sm text-gray-700 hover:text-directus-purple dark:text-gray-300"
        >
          {node.label}
        </Link>
        {hasChildren && (
          <span className="text-xs text-gray-400">
            {node.children!.length}
          </span>
        )}
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              collection={collection}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
