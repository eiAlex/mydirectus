"use client";

import { Archive, ArrowLeft, ArrowUpDown, Bookmark, Calendar, ChevronDown, ChevronUp, Columns, Download, GitBranch, Image, LayoutGrid, List, MapPin, Plus, Star, Trash2, Upload } from "lucide-react";
import { ExportDialog } from "@/components/ui/export-dialog";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Filter, FilterBar } from "@/components/filters/filter-bar";
import { CalendarView } from "@/components/items/calendar-view";
import { CardView } from "@/components/items/card-view";
import { GalleryView } from "@/components/items/gallery-view";
import { KanbanView } from "@/components/items/kanban-view";
import { MapView } from "@/components/items/map-view";
import { TreeView } from "@/components/items/tree-view";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { BulkEditModal } from "@/components/ui/bulk-edit-modal";
import { Button } from "@/components/ui/button";
import { InlineEditCell } from "@/components/items/inline-edit-cell";
import { ColumnPicker } from "@/components/ui/column-picker";
import { ImportModal } from "@/components/ui/import-modal";
import { Pagination } from "@/components/ui/pagination";
import { RowActions } from "@/components/ui/row-actions";
import { SavePresetModal } from "@/components/ui/save-preset-modal";
import { SearchInput } from "@/components/ui/search-input";
import { useToast } from "@/components/ui/toast";
import { CellDisplay } from "@/components/ui/cell-display";
import { CollectionStats } from "@/components/items/collection-stats";
import { useFavorites } from "@/hooks/use-favorites";
import { useLayoutPreferences } from "@/hooks/use-layout-preferences";
import { useRecentCollections } from "@/hooks/use-recent-collections";

interface FieldInfo {
  field: string;
  type: string;
  schema?: { is_primary_key?: boolean };
  meta?: { interface?: string | null; options?: Record<string, unknown> | null };
  relation?: { related_collection: string };
}

const PAGE_SIZE = 25;

export default function CollectionItemsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addRecent } = useRecentCollections();
  const collection = params.collection as string;
  const { prefs, updatePrefs } = useLayoutPreferences(collection);

  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [fields, setFields] = useState<FieldInfo[]>([]);
  const [primaryKeyField, setPrimaryKeyField] = useState<string>("id");
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<string>(prefs.sortField || "");
  const [sortDir, setSortDir] = useState<"asc" | "desc">(prefs.sortDir || "asc");
  const [filters, setFilters] = useState<Filter[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [layout, setLayout] = useState<"table" | "cards" | "gallery" | "kanban" | "calendar" | "tree" | "map">(prefs.layout || "table");
  const [visibleColumns, setVisibleColumns] = useState<string[]>(prefs.visibleColumns || []);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  useEffect(() => {
    addRecent(collection);
  }, [collection, addRecent]);

  useEffect(() => {
    async function checkSingleton() {
      try {
        const res = await fetch("/api/collections");
        if (res.ok) {
          const cols = await res.json();
          const col = cols.find((c: { collection: string }) => c.collection === collection);
          if (col?.meta?.singleton) {
            const itemRes = await fetch(`/api/items/${collection}?limit=1`);
            if (itemRes.ok) {
              const data = await itemRes.json();
              const items = data.data || [];
              if (items.length > 0) {
                const pkField = Object.keys(items[0])[0];
                router.replace(`/collections/${collection}/${items[0][pkField]}`);
              }
            }
          }
        }
      } catch {
        // not singleton, continue normally
      }
    }
    checkSingleton();
  }, [collection, router]);

  useEffect(() => {
    async function fetchFields() {
      try {
        const res = await fetch(`/api/fields/${collection}`);
        if (res.ok) {
          const data = await res.json();
          const pkField = data.find(
            (f: FieldInfo) => f.schema?.is_primary_key
          );
          if (pkField) setPrimaryKeyField(pkField.field);
          const filtered = data.filter((f: FieldInfo) => !f.field.startsWith("$")).slice(0, 8);
          setFields(filtered);
          const savedCols = prefs.visibleColumns;
          if (savedCols && savedCols.length > 0) {
            const validCols = savedCols.filter((c: string) => filtered.some((f: FieldInfo) => f.field === c));
            setVisibleColumns(validCols.length > 0 ? validCols : filtered.slice(0, 6).map((f: FieldInfo) => f.field));
          } else {
            setVisibleColumns(filtered.slice(0, 6).map((f: FieldInfo) => f.field));
          }
        }
      } catch {
        showToast("Erro ao carregar items", "error");
      }
    }
    fetchFields();
  }, [collection]);

  const [fetchError, setFetchError] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setFetchError(false);
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        page: String(page),
      });

      // Build fields parameter to expand relational data
      const relationalFields = fields.filter((f) => f.relation);
      if (relationalFields.length > 0) {
        const fieldsList = ["*", ...relationalFields.map((f) => `${f.field}.*`)];
        params.set("fields", fieldsList.join(","));
      }

      if (search) params.set("search", search);
      if (sortField) params.set("sort", sortDir === "desc" ? `-${sortField}` : sortField);

      const activeFilters = filters.filter(
        (f) => f.value || ["_null", "_nnull"].includes(f.operator)
      );
      if (activeFilters.length > 0) {
        const filterObj: Record<string, Record<string, string>> = {};
        for (const f of activeFilters) {
          filterObj[f.field] = { [f.operator]: f.value };
        }
        params.set("filter", JSON.stringify(filterObj));
      }

      const res = await fetch(`/api/items/${collection}?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.data || []);
        setTotal(data.meta?.total_count ?? data.data?.length ?? 0);
      } else {
        setFetchError(true);
      }
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, [collection, page, search, sortField, sortDir, filters, fields]);

  useEffect(() => {
    if (fields.length > 0) fetchItems();
  }, [fetchItems, fields.length]);

  function handleSort(field: string) {
    if (sortField === field) {
      const newDir = sortDir === "asc" ? "desc" : "asc";
      setSortDir(newDir);
      updatePrefs({ sortField: field, sortDir: newDir });
    } else {
      setSortField(field);
      setSortDir("asc");
      updatePrefs({ sortField: field, sortDir: "asc" });
    }
    setPage(1);
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleFiltersChange(newFilters: Filter[]) {
    setFilters(newFilters);
    setPage(1);
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selected.size === items.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(items.map((item) => String(item[primaryKeyField]))));
    }
  }

  async function handleBatchDelete() {
    if (selected.size === 0) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/items/${collection}/batch`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keys: [...selected] }),
      });
      if (!res.ok) throw new Error("Batch delete failed");
      showToast(`${selected.size} item(s) excluído(s)`, "success");
      setSelected(new Set());
      fetchItems();
    } catch {
      showToast("Erro ao excluir items", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function handleBulkEdit(field: string, value: string) {
    try {
      const res = await fetch(`/api/items/${collection}/batch`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keys: [...selected], data: { [field]: value } }),
      });
      if (!res.ok) throw new Error("Batch update failed");
      showToast(`${selected.size} item(s) atualizado(s)`, "success");
      setSelected(new Set());
      setShowBulkEdit(false);
      fetchItems();
    } catch {
      showToast("Erro ao atualizar items", "error");
    }
  }


  const displayFields = fields.filter((f) => visibleColumns.includes(f.field));
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={collection} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/collections"
                className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
              >
                <ArrowLeft size={14} />
                Voltar para Collections
              </Link>
              <button
                onClick={() => toggleFavorite(collection)}
                className="rounded p-1 text-gray-400 hover:text-amber-500"
                title={isFavorite(collection) ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              >
                <Star size={16} className={isFavorite(collection) ? "fill-amber-400 text-amber-400" : ""} />
              </button>
              <button
                onClick={() => setShowPresetModal(true)}
                className="rounded p-1 text-gray-400 hover:text-directus-purple"
                title="Salvar preset atual"
              >
                <Bookmark size={16} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <button
                  onClick={() => setShowExportDialog(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-600 hover:text-directus-purple dark:text-gray-400 dark:hover:text-directus-purple"
                  title="Exportar"
                >
                  <Download size={13} />
                  Exportar
                </button>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="flex items-center gap-1 border-l border-gray-200 px-2.5 py-1.5 text-xs text-gray-600 hover:text-directus-purple dark:border-gray-700 dark:text-gray-400 dark:hover:text-directus-purple"
                >
                  <Upload size={13} />
                  Importar
                </button>
              </div>
              <Link href={`/collections/${collection}/new`}>
                <Button>
                  <Plus size={16} className="mr-1" />
                  Novo Item
                </Button>
              </Link>
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="w-full max-w-xs">
              <SearchInput
                value={search}
                onChange={handleSearch}
                placeholder={`Buscar em ${collection}...`}
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {total} {total === 1 ? "item" : "items"}
              </div>
              <ColumnPicker
                fields={fields}
                visible={visibleColumns}
                onChange={(cols) => {
                  setVisibleColumns(cols);
                  updatePrefs({ visibleColumns: cols });
                }}
              />
              <div className="flex items-center rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <button
                  onClick={() => { setLayout("table"); updatePrefs({ layout: "table" }); }}
                  className={`rounded-l-lg p-1.5 ${layout === "table" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Tabela"
                >
                  <List size={14} />
                </button>
                <button
                  onClick={() => { setLayout("cards"); updatePrefs({ layout: "cards" }); }}
                  className={`p-1.5 ${layout === "cards" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Cards"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => { setLayout("gallery"); updatePrefs({ layout: "gallery" }); }}
                  className={`p-1.5 ${layout === "gallery" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Galeria"
                >
                  <Image size={14} />
                </button>
                <button
                  onClick={() => { setLayout("kanban"); updatePrefs({ layout: "kanban" }); }}
                  className={`p-1.5 ${layout === "kanban" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Kanban"
                >
                  <Columns size={14} />
                </button>
                <button
                  onClick={() => { setLayout("calendar"); updatePrefs({ layout: "calendar" }); }}
                  className={`p-1.5 ${layout === "calendar" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Calendário"
                >
                  <Calendar size={14} />
                </button>
                <button
                  onClick={() => { setLayout("tree"); updatePrefs({ layout: "tree" }); }}
                  className={`p-1.5 ${layout === "tree" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Árvore"
                >
                  <GitBranch size={14} />
                </button>
                <button
                  onClick={() => { setLayout("map"); updatePrefs({ layout: "map" }); }}
                  className={`rounded-r-lg p-1.5 ${layout === "map" ? "bg-directus-purple text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  title="Mapa"
                >
                  <MapPin size={14} />
                </button>
              </div>
            </div>
          </div>

          {fields.length > 0 && (
            <div className="mb-4">
              <FilterBar
                filters={filters}
                onChange={handleFiltersChange}
                fields={fields}
              />
            </div>
          )}

          {fields.length > 0 && (
            <div className="mb-4">
              <CollectionStats collection={collection} fields={fields} />
            </div>
          )}

          {fetchError && !loading && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800 dark:bg-red-900/20">
              <span className="text-sm text-red-700 dark:text-red-400">
                Erro ao carregar items. Verifique sua conexão ou permissões.
              </span>
              <button
                onClick={() => fetchItems()}
                className="text-sm font-medium text-red-700 hover:underline dark:text-red-400"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {loading ? (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
              <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
                <div className="flex gap-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-4 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                  ))}
                </div>
              </div>
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex gap-4 border-b border-gray-50 px-4 py-3.5 dark:border-gray-700">
                  {[...Array(5)].map((_, j) => (
                    <div key={j} className={`h-4 animate-pulse rounded bg-gray-100 dark:bg-gray-700 ${j === 0 ? "w-16" : "w-28"}`} style={{ animationDelay: `${(i * 5 + j) * 50}ms` }} />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Batch action bar */}
              {selected.size > 0 && (
                <div className="mb-3 flex items-center gap-3 rounded-lg bg-directus-purple/5 px-4 py-2 dark:bg-directus-purple/10">
                  <span className="text-sm font-medium text-directus-purple">
                    {selected.size} selecionado{selected.size > 1 ? "s" : ""}
                  </span>
                  <button
                    onClick={handleBatchDelete}
                    disabled={deleting}
                    className="flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={12} />
                    {deleting ? "Excluindo..." : "Excluir"}
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        const res = await fetch(`/api/items/${collection}/batch`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ keys: [...selected], data: { status: "archived" } }),
                        });
                        if (!res.ok) throw new Error("Archive failed");
                        showToast(`${selected.size} item(s) arquivado(s)`, "success");
                        setSelected(new Set());
                        fetchItems();
                      } catch {
                        showToast("Erro ao arquivar", "error");
                      }
                    }}
                    className="flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/20"
                  >
                    <Archive size={12} />
                    Arquivar
                  </button>
                  <button
                    onClick={() => setShowBulkEdit(true)}
                    className="flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-directus-purple hover:bg-directus-purple/5"
                  >
                    Editar em massa
                  </button>
                  <button
                    onClick={() => setSelected(new Set())}
                    className="ml-auto text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    Limpar seleção
                  </button>
                </div>
              )}

              {items.length > 0 ? (
                layout === "gallery" ? (
                  <div>
                    <GalleryView
                      items={items}
                      collection={collection}
                      primaryKeyField={primaryKeyField}
                      imageField={fields.find((f) => f.type === "uuid" && f.field.match(/image|photo|avatar|thumbnail|cover/i))?.field}
                      titleField={displayFields[0]?.field}
                      subtitleField={displayFields[1]?.field}
                    />
                    <div className="mt-4">
                      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
                    </div>
                  </div>
                ) : layout === "table" ? (
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                            <th className="w-10 px-3 py-3">
                              <input
                                type="checkbox"
                                checked={selected.size === items.length && items.length > 0}
                                onChange={toggleSelectAll}
                                className="rounded border-gray-300"
                              />
                            </th>
                            {displayFields.map((field) => (
                              <th
                                key={field.field}
                                className="cursor-pointer select-none px-4 py-3 font-medium text-gray-600 hover:text-directus-purple dark:text-gray-400 dark:hover:text-directus-purple"
                                onClick={() => handleSort(field.field)}
                              >
                                <span className="inline-flex items-center gap-1">
                                  {field.field}
                                  {sortField === field.field ? (
                                    sortDir === "asc" ? (
                                      <ChevronUp size={14} />
                                    ) : (
                                      <ChevronDown size={14} />
                                    )
                                  ) : (
                                    <ArrowUpDown size={12} className="opacity-30" />
                                  )}
                                </span>
                              </th>
                            ))}
                            <th className="w-10 px-3 py-3" />
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((item, idx) => {
                            const itemId = item[primaryKeyField];
                            const isSelected = selected.has(String(itemId));
                            return (
                              <tr
                                key={idx}
                                className={`border-b border-gray-50 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50 ${isSelected ? "bg-directus-purple/5" : ""}`}
                              >
                                <td className="w-10 px-3 py-3">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleSelect(String(itemId))}
                                    className="rounded border-gray-300"
                                  />
                                </td>
                                {displayFields.map((field, fieldIdx) => (
                                  <td
                                    key={field.field}
                                    className="max-w-[200px] truncate px-4 py-3"
                                  >
                                    {fieldIdx === 0 && itemId != null ? (
                                      <Link
                                        href={`/collections/${collection}/${itemId}`}
                                        className="text-directus-purple hover:underline"
                                      >
                                        {formatValue(item[field.field])}
                                      </Link>
                                    ) : field.relation || field.type === "boolean" || field.type === "dateTime" || field.type === "timestamp" || field.type === "date" || field.field.match(/status|state|stage/i) || field.field.match(/valor|price|preco|cost|amount|total/i) ? (
                                      <CellDisplay
                                        value={item[field.field]}
                                        type={field.type}
                                        field={field.field}
                                        relation={field.relation}
                                      />
                                    ) : (
                                      <InlineEditCell
                                        value={item[field.field]}
                                        fieldType={field.type}
                                        displayValue={formatValue(item[field.field])}
                                        onSave={async (newValue) => {
                                          const res = await fetch(`/api/items/${collection}/${itemId}`, {
                                            method: "PATCH",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ [field.field]: newValue }),
                                          });
                                          if (!res.ok) throw new Error("Save failed");
                                          setItems((prev) => prev.map((it) =>
                                            it[primaryKeyField] === itemId
                                              ? { ...it, [field.field]: newValue }
                                              : it
                                          ));
                                        }}
                                      />
                                    )}
                                  </td>
                                ))}
                                <td className="w-10 px-3 py-3">
                                  <RowActions
                                    editHref={`/collections/${collection}/${itemId}`}
                                    onDuplicate={async () => {
                                      try {
                                        const copy = { ...item };
                                        delete copy[primaryKeyField];
                                        await fetch(`/api/items/${collection}`, {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify(copy),
                                        });
                                        showToast("Item duplicado!", "success");
                                        fetchItems();
                                      } catch {
                                        showToast("Erro ao duplicar", "error");
                                      }
                                    }}
                                    onDelete={async () => {
                                      try {
                                        await fetch(`/api/items/${collection}/${itemId}`, { method: "DELETE" });
                                        showToast("Item excluído", "success");
                                        fetchItems();
                                      } catch {
                                        showToast("Erro ao excluir", "error");
                                      }
                                    }}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      onPageChange={setPage}
                    />
                  </div>
                ) : layout === "kanban" ? (
                  <KanbanView
                    collection={collection}
                    primaryKeyField={primaryKeyField}
                    groupField={fields.find((f) => f.type === "string" && f.field.match(/status|state|stage|phase|category|group/i))?.field || displayFields[1]?.field || "status"}
                    titleField={displayFields[0]?.field}
                    items={items}
                    groups={[...new Set(items.map((item) => {
                      const gf = fields.find((f) => f.type === "string" && f.field.match(/status|state|stage|phase|category|group/i))?.field || displayFields[1]?.field || "status";
                      return String(item[gf] || "");
                    }))]}
                    onMove={async (itemId, newGroup) => {
                      const gf = fields.find((f) => f.type === "string" && f.field.match(/status|state|stage|phase|category|group/i))?.field || displayFields[1]?.field || "status";
                      try {
                        const res = await fetch(`/api/items/${collection}/${itemId}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ [gf]: newGroup }),
                        });
                        if (!res.ok) throw new Error();
                        fetchItems();
                      } catch {
                        showToast("Erro ao mover item", "error");
                      }
                    }}
                  />
                ) : layout === "calendar" ? (
                  <CalendarView
                    collection={collection}
                    primaryKeyField={primaryKeyField}
                    dateField={fields.find((f) => f.type === "timestamp" || f.type === "dateTime" || f.type === "date")?.field || "date_created"}
                    titleField={displayFields[0]?.field}
                    items={items}
                  />
                ) : layout === "tree" ? (
                  <TreeView
                    items={items}
                    collection={collection}
                    primaryKeyField={primaryKeyField}
                    labelField={displayFields[0]?.field || primaryKeyField}
                    parentField={fields.find((f) => f.field.match(/parent/i))?.field || "parent_id"}
                  />
                ) : layout === "map" ? (
                  <MapView
                    items={items}
                    collection={collection}
                    primaryKeyField={primaryKeyField}
                    latField={fields.find((f) => f.field.match(/lat/i))?.field || "latitude"}
                    lngField={fields.find((f) => f.field.match(/lng|lon/i))?.field || "longitude"}
                    titleField={displayFields[0]?.field}
                  />
                ) : (
                  <div>
                    <CardView
                      items={items}
                      collection={collection}
                      primaryKeyField={primaryKeyField}
                      displayFields={displayFields}
                    />
                    <div className="mt-4">
                      <Pagination
                        page={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                      />
                    </div>
                  </div>
                )
              ) : (
                <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
                  {search || filters.length > 0 ? (
                    <>
                      <p className="text-gray-500 dark:text-gray-400">
                        Nenhum item corresponde aos filtros
                      </p>
                      <button
                        onClick={() => { setSearch(""); setFilters([]); }}
                        className="mt-3 text-sm font-medium text-directus-purple hover:underline"
                      >
                        Limpar filtros
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-500 dark:text-gray-400">
                        Nenhum item nesta collection
                      </p>
                      <Link
                        href={`/collections/${collection}/new`}
                        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-directus-purple hover:underline"
                      >
                        <Plus size={14} />
                        Criar primeiro item
                      </Link>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <BulkEditModal
        open={showBulkEdit}
        onClose={() => setShowBulkEdit(false)}
        onApply={handleBulkEdit}
        fields={fields}
        count={selected.size}
      />

      <SavePresetModal
        open={showPresetModal}
        onClose={() => setShowPresetModal(false)}
        collection={collection}
        onSave={async (name, icon) => {
          try {
            const preset = {
              bookmark: name,
              icon,
              collection,
              layout,
              search,
              filters: filters.length > 0 ? filters : undefined,
              sort: sortField ? (sortDir === "desc" ? `-${sortField}` : sortField) : undefined,
            };
            const res = await fetch("/api/presets", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(preset),
            });
            if (res.ok) {
              showToast("Preset salvo!", "success");
            } else {
              showToast("Erro ao salvar preset", "error");
            }
          } catch {
            showToast("Erro ao salvar preset", "error");
          }
          setShowPresetModal(false);
        }}
      />

      <ImportModal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        collection={collection}
        onImport={async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch(`/api/items/${collection}/import`, {
            method: "POST",
            body: formData,
          });
          if (!res.ok) throw new Error("Import failed");
          showToast("Importação concluída!", "success");
          setShowImportModal(false);
          fetchItems();
        }}
      />

      <ExportDialog
        open={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        collection={collection}
        filters={filters.length > 0 ? JSON.stringify(filters.reduce((acc, f) => ({ ...acc, [f.field]: { [f.operator]: f.value } }), {})) : undefined}
        search={search || undefined}
        sort={sortField ? (sortDir === "desc" ? `-${sortField}` : sortField) : undefined}
      />
    </div>
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    // Try common display fields
    for (const key of ["nome", "name", "title", "label", "display_name", "filename_download"]) {
      if (obj[key] && typeof obj[key] === "string") return obj[key] as string;
    }
    // Try first short string value
    for (const val of Object.values(obj)) {
      if (typeof val === "string" && val.length < 100 && val.length > 0) return val;
    }
    // Fallback to id
    if (obj.id !== undefined) return `#${obj.id}`;
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `${value.length} item${value.length !== 1 ? "s" : ""}`;
  }
  return String(value);
}
