"use client";

import { useEffect, useState } from "react";

interface CollectionStatsProps {
  collection: string;
  fields: {
    field: string;
    type: string;
    meta?: { interface?: string | null; options?: Record<string, unknown> | null };
  }[];
}

interface AggregateData {
  count?: number;
  numericStats?: Record<string, { avg: number | null; min: number | null; max: number | null }>;
  breakdowns?: Record<string, { value: string; count: number }[]>;
}

export function CollectionStats({ collection, fields }: CollectionStatsProps) {
  const [data, setData] = useState<AggregateData | null>(null);
  const [loading, setLoading] = useState(true);

  const numericFields = fields.filter(
    (f) => f.type === "integer" || f.type === "float" || f.type === "decimal" || f.type === "bigInteger",
  );

  const statusFields = fields.filter(
    (f) =>
      f.meta?.interface === "select-dropdown" ||
      f.meta?.interface === "select-radio" ||
      f.field === "status",
  );

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);

      try {
        // Build aggregate query for count + numeric stats
        const params = new URLSearchParams();
        params.append("aggregate[count]", "*");

        for (const nf of numericFields) {
          params.append("aggregate[avg]", nf.field);
          params.append("aggregate[min]", nf.field);
          params.append("aggregate[max]", nf.field);
        }

        const aggregateRes = await fetch(`/api/items/${collection}?${params.toString()}`);
        const aggregateJson = await aggregateRes.json();

        const raw = aggregateJson?.data?.[0] || aggregateJson?.[0] || {};

        const count = raw.count?.["*"] ?? raw.count ?? null;

        const numericStats: AggregateData["numericStats"] = {};
        for (const nf of numericFields) {
          numericStats[nf.field] = {
            avg: raw.avg?.[nf.field] ?? null,
            min: raw.min?.[nf.field] ?? null,
            max: raw.max?.[nf.field] ?? null,
          };
        }

        // Fetch breakdowns for status/dropdown fields
        const breakdowns: AggregateData["breakdowns"] = {};

        for (const sf of statusFields) {
          const breakdownParams = new URLSearchParams();
          breakdownParams.append("aggregate[count]", "*");
          breakdownParams.append("groupBy[]", sf.field);

          const breakdownRes = await fetch(`/api/items/${collection}?${breakdownParams.toString()}`);
          const breakdownJson = await breakdownRes.json();

          const items = breakdownJson?.data || breakdownJson || [];
          breakdowns[sf.field] = items.map((item: Record<string, unknown>) => ({
            value: String(item[sf.field] ?? "—"),
            count: (item.count as Record<string, unknown> | undefined)?.["*"] ?? item.count ?? 0,
          }));
        }

        setData({
          count: typeof count === "number" ? count : parseInt(count, 10) || 0,
          numericStats,
          breakdowns,
        });
      } catch (err) {
        console.error("Erro ao buscar estatísticas da coleção:", err);
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection]);

  if (loading) {
    return (
      <div className="flex gap-3 overflow-x-auto py-2">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-20 w-40 shrink-0 animate-pulse rounded-xl border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
          />
        ))}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="flex gap-3 overflow-x-auto py-2">
      {/* Total de itens */}
      <StatCard label="Total de Itens" value={data.count?.toLocaleString("pt-BR") ?? "—"} />

      {/* Estatísticas de campos numéricos */}
      {numericFields.map((nf) => {
        const stats = data.numericStats?.[nf.field];
        if (!stats) return null;

        return (
          <div
            key={nf.field}
            className="flex shrink-0 flex-col gap-1 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <span className="text-xs font-medium text-directus-purple">{nf.field}</span>
            <div className="flex gap-3 text-xs text-gray-600 dark:text-gray-400">
              <span>
                <strong className="text-gray-800 dark:text-gray-200">Méd:</strong>{" "}
                {stats.avg !== null ? Number(stats.avg).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : "—"}
              </span>
              <span>
                <strong className="text-gray-800 dark:text-gray-200">Mín:</strong>{" "}
                {stats.min !== null ? Number(stats.min).toLocaleString("pt-BR") : "—"}
              </span>
              <span>
                <strong className="text-gray-800 dark:text-gray-200">Máx:</strong>{" "}
                {stats.max !== null ? Number(stats.max).toLocaleString("pt-BR") : "—"}
              </span>
            </div>
          </div>
        );
      })}

      {/* Breakdown de campos status/dropdown */}
      {statusFields.map((sf) => {
        const breakdown = data.breakdowns?.[sf.field];
        if (!breakdown || breakdown.length === 0) return null;

        return (
          <div
            key={sf.field}
            className="flex shrink-0 flex-col gap-1 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <span className="text-xs font-medium text-directus-purple">{sf.field}</span>
            <div className="flex flex-wrap gap-2 text-xs text-gray-600 dark:text-gray-400">
              {breakdown.map((entry) => (
                <span
                  key={entry.value}
                  className="inline-flex items-center gap-1 rounded-full border border-gray-100 bg-gray-50 px-2 py-0.5 dark:border-gray-600 dark:bg-gray-700"
                >
                  <span className="font-medium text-gray-800 dark:text-gray-200">{entry.value}</span>
                  <span className="text-gray-500 dark:text-gray-400">{Number(entry.count).toLocaleString("pt-BR")}</span>
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex shrink-0 flex-col gap-1 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <span className="text-xs font-medium text-directus-purple">{label}</span>
      <span className="text-lg font-semibold text-gray-800 dark:text-gray-100">{value}</span>
    </div>
  );
}
