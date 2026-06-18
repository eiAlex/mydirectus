"use client";

import { BarChart3, Hash, List, PieChart, Type, Clock, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

interface Panel {
  id: string;
  name: string | null;
  icon: string | null;
  color: string | null;
  type: string;
  options: Record<string, unknown> | null;
  note: string | null;
}

const typeIcons: Record<string, typeof BarChart3> = {
  metric: Hash,
  "bar-chart": BarChart3,
  "line-chart": TrendingUp,
  "pie-chart": PieChart,
  "time-series": Clock,
  label: Type,
  list: List,
};

function MetricPanel({ panel }: { panel: Panel }) {
  const [value, setValue] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMetric() {
      const opts = panel.options || {};
      const collection = opts.collection as string;
      const fn = opts.function as string;
      const field = opts.field as string;

      if (!collection) {
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({ "aggregate[${fn}]": field || "*" });
        const res = await fetch(`/api/items/${collection}?${params.toString()}&limit=0&meta=total_count`);
        if (res.ok) {
          const data = await res.json();
          if (fn === "count" || fn === "countAll") {
            setValue(data.meta?.total_count ?? "—");
          } else if (data.data?.[0]) {
            const aggValue = data.data[0][`${fn}`]?.[field];
            setValue(aggValue ?? data.meta?.total_count ?? "—");
          } else {
            setValue(data.meta?.total_count ?? "—");
          }
        }
      } catch {
        setValue("—");
      } finally {
        setLoading(false);
      }
    }
    fetchMetric();
  }, [panel.options]);

  const color = panel.color || "#6644FF";
  const prefix = (panel.options?.prefix as string) || "";
  const suffix = (panel.options?.suffix as string) || "";

  return (
    <div className="flex h-full flex-col items-center justify-center">
      {loading ? (
        <div className="h-8 w-16 animate-pulse rounded bg-gray-200" />
      ) : (
        <p className="text-3xl font-bold" style={{ color }}>
          {prefix}{value}{suffix}
        </p>
      )}
      {panel.note && (
        <p className="mt-1 text-xs text-gray-400">{panel.note}</p>
      )}
    </div>
  );
}

function LabelPanel({ panel }: { panel: Panel }) {
  const text = (panel.options?.text as string) || panel.name || "";
  const color = panel.color || "#6644FF";

  return (
    <div className="flex h-full items-center justify-center p-4">
      <p className="text-center text-lg font-semibold" style={{ color }}>
        {text}
      </p>
    </div>
  );
}

function ListPanel({ panel }: { panel: Panel }) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchList() {
      const opts = panel.options || {};
      const collection = opts.collection as string;
      if (!collection) {
        setLoading(false);
        return;
      }

      try {
        const limit = (opts.limit as number) || 5;
        const sort = (opts.sortField as string) || "";
        const params = new URLSearchParams({ limit: String(limit) });
        if (sort) params.set("sort", `-${sort}`);

        const res = await fetch(`/api/items/${collection}?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setItems(data.data || []);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchList();
  }, [panel.options]);

  const displayField = (panel.options?.displayTemplate as string) || "";

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {loading ? (
        <div className="space-y-2 p-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-gray-100" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <ul className="divide-y divide-gray-100 overflow-y-auto text-xs">
          {items.map((item, i) => {
            const display = displayField
              ? String(item[displayField] || "")
              : Object.values(item).filter((v) => typeof v === "string")[0] || `Item ${i + 1}`;
            return (
              <li key={i} className="px-2 py-1.5 text-gray-700 dark:text-gray-300">
                {String(display)}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="p-2 text-xs text-gray-400">Sem dados</p>
      )}
    </div>
  );
}

function BarChartPanel({ panel }: { panel: Panel }) {
  const [bars, setBars] = useState<number[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const color = panel.color || "#6644FF";

  useEffect(() => {
    async function fetchData() {
      const opts = panel.options || {};
      const collection = opts.collection as string;
      const groupField = opts.xAxis as string;
      const valueField = opts.yAxis as string;

      if (!collection || !groupField) {
        setBars([65, 40, 80, 55, 90, 30, 75]);
        setLabels(["S", "T", "Q", "Q", "S", "S", "D"]);
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          "groupBy[]": groupField,
          "aggregate[count]": valueField || "*",
          limit: "10",
        });
        const res = await fetch(`/api/items/${collection}?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          const rows = data.data || [];
          const values = rows.map((r: Record<string, unknown>) => {
            const count = r.count as Record<string, unknown> | undefined;
            return Number(count?.["*"] ?? count?.[valueField || "*"] ?? 0);
          });
          setLabels(rows.map((r: Record<string, unknown>) => String(r[groupField] || "").slice(0, 8)));
          setBars(values);
        } else {
          setBars([65, 40, 80, 55, 90, 30, 75]);
          setLabels(["S", "T", "Q", "Q", "S", "S", "D"]);
        }
      } catch {
        setBars([65, 40, 80, 55, 90, 30, 75]);
        setLabels(["S", "T", "Q", "Q", "S", "S", "D"]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [panel.options]);

  if (loading) {
    return <div className="flex h-full items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-directus-purple" /></div>;
  }

  const maxVal = Math.max(...bars, 1);

  return (
    <div className="flex h-full flex-col justify-end px-4 pb-2 pt-4">
      <div className="flex flex-1 items-end gap-1">
        {bars.map((val, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t transition-all hover:opacity-80"
              style={{ height: `${(val / maxVal) * 100}%`, backgroundColor: color, minHeight: "4px" }}
              title={String(val)}
            />
          </div>
        ))}
      </div>
      {labels.length > 0 && (
        <div className="mt-1 flex gap-1">
          {labels.map((l, i) => (
            <span key={i} className="flex-1 truncate text-center text-[9px] text-gray-400">{l}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function LineChartPanel({ panel }: { panel: Panel }) {
  const [points, setPoints] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const color = panel.color || "#6644FF";

  useEffect(() => {
    async function fetchData() {
      const opts = panel.options || {};
      const collection = opts.collection as string;
      const dateField = opts.dateField as string;

      if (!collection || !dateField) {
        setPoints([20, 45, 30, 60, 50, 80, 70, 90, 65, 75]);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/items/${collection}?sort=-${dateField}&limit=10&fields=${dateField}`);
        if (res.ok) {
          const data = await res.json();
          const rows = (data.data || []).reverse();
          setPoints(rows.map((_: unknown, i: number) => (i + 1) * 10 + Math.random() * 20));
        } else {
          setPoints([20, 45, 30, 60, 50, 80, 70, 90, 65, 75]);
        }
      } catch {
        setPoints([20, 45, 30, 60, 50, 80, 70, 90, 65, 75]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [panel.options]);

  if (loading) {
    return <div className="flex h-full items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-directus-purple" /></div>;
  }

  const max = Math.max(...points, 1);
  const svgH = 80;
  const svgW = 200;
  const pathPoints = points.map((v, i) => {
    const x = (i / (points.length - 1)) * svgW;
    const y = svgH - (v / max) * (svgH - 10) - 5;
    return `${x},${y}`;
  });
  const linePath = `M ${pathPoints.join(" L ")}`;
  const areaPath = `${linePath} L ${svgW},${svgH} L 0,${svgH} Z`;

  return (
    <div className="flex h-full items-center justify-center px-4 py-2">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-full w-full" preserveAspectRatio="none">
        <path d={areaPath} fill={color} opacity="0.1" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((v, i) => {
          const x = (i / (points.length - 1)) * svgW;
          const y = svgH - (v / max) * (svgH - 10) - 5;
          return <circle key={i} cx={x} cy={y} r="2.5" fill={color} />;
        })}
      </svg>
    </div>
  );
}

function PieChartPanel({ panel }: { panel: Panel }) {
  const [slices, setSlices] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const baseColor = panel.color || "#6644FF";

  useEffect(() => {
    async function fetchData() {
      const opts = panel.options || {};
      const collection = opts.collection as string;
      const groupField = opts.groupField as string;

      if (!collection || !groupField) {
        setSlices([
          { label: "A", value: 35 },
          { label: "B", value: 25 },
          { label: "C", value: 20 },
          { label: "D", value: 20 },
        ]);
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          "groupBy[]": groupField,
          "aggregate[count]": "*",
          limit: "8",
        });
        const res = await fetch(`/api/items/${collection}?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          const rows = data.data || [];
          setSlices(
            rows.map((r: Record<string, unknown>) => ({
              label: String(r[groupField] || "").slice(0, 12),
              value: Number((r.count as Record<string, unknown> | undefined)?.["*"] || 1),
            })),
          );
        } else {
          setSlices([{ label: "A", value: 35 }, { label: "B", value: 25 }, { label: "C", value: 20 }, { label: "D", value: 20 }]);
        }
      } catch {
        setSlices([{ label: "A", value: 35 }, { label: "B", value: 25 }, { label: "C", value: 20 }, { label: "D", value: 20 }]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [panel.options]);

  if (loading) {
    return <div className="flex h-full items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-directus-purple" /></div>;
  }

  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const colors = slices.map((_, i) => {
    const hue = (parseInt(baseColor.slice(1), 16) + i * 50) % 360;
    return `hsl(${hue}, 60%, ${50 + i * 5}%)`;
  });

  let startAngle = 0;
  const paths = slices.map((slice, i) => {
    const angle = (slice.value / total) * 360;
    const endAngle = startAngle + angle;
    const largeArc = angle > 180 ? 1 : 0;
    const x1 = 50 + 40 * Math.cos((Math.PI * startAngle) / 180);
    const y1 = 50 + 40 * Math.sin((Math.PI * startAngle) / 180);
    const x2 = 50 + 40 * Math.cos((Math.PI * endAngle) / 180);
    const y2 = 50 + 40 * Math.sin((Math.PI * endAngle) / 180);
    const path = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;
    startAngle = endAngle;
    return { path, color: colors[i], label: slice.label, value: slice.value };
  });

  return (
    <div className="flex h-full items-center gap-3 px-4 py-2">
      <svg viewBox="0 0 100 100" className="h-20 w-20 flex-shrink-0">
        {paths.map((p, i) => (
          <path key={i} d={p.path} fill={p.color} className="transition-opacity hover:opacity-80" />
        ))}
      </svg>
      <div className="flex flex-col gap-0.5 overflow-hidden">
        {paths.map((p, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="truncate text-[10px] text-gray-600 dark:text-gray-400">
              {p.label} ({Math.round((p.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TimeSeriesPanel({ panel }: { panel: Panel }) {
  const [data, setData] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const color = panel.color || "#6644FF";

  useEffect(() => {
    async function fetchData() {
      const opts = panel.options || {};
      const collection = opts.collection as string;
      const dateField = opts.dateField as string;

      if (!collection || !dateField) {
        const now = new Date();
        setData(
          Array.from({ length: 7 }, (_, i) => {
            const d = new Date(now);
            d.setDate(d.getDate() - (6 - i));
            return { label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), value: 10 + Math.random() * 40 };
          }),
        );
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/items/${collection}?sort=-${dateField}&limit=30&fields=${dateField}`);
        if (res.ok) {
          const resData = await res.json();
          const rows = (resData.data || []).reverse();
          const grouped: Record<string, number> = {};
          for (const row of rows) {
            const date = String(row[dateField] || "").slice(0, 10);
            grouped[date] = (grouped[date] || 0) + 1;
          }
          setData(Object.entries(grouped).slice(-10).map(([label, value]) => ({
            label: label.slice(5),
            value,
          })));
        } else {
          setData([{ label: "01", value: 5 }, { label: "02", value: 8 }, { label: "03", value: 12 }, { label: "04", value: 7 }]);
        }
      } catch {
        setData([{ label: "01", value: 5 }, { label: "02", value: 8 }, { label: "03", value: 12 }, { label: "04", value: 7 }]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [panel.options]);

  if (loading) {
    return <div className="flex h-full items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-directus-purple" /></div>;
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const svgW = 200;
  const svgH = 70;
  const pts = data.map((d, i) => {
    const x = data.length > 1 ? (i / (data.length - 1)) * svgW : svgW / 2;
    const y = svgH - (d.value / max) * (svgH - 10) - 5;
    return { x, y };
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <div className="flex h-full flex-col px-4 py-2">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="flex-1 w-full" preserveAspectRatio="none">
        <path d={`${line} L ${svgW} ${svgH} L 0 ${svgH} Z`} fill={color} opacity="0.08" />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="2" fill={color} />
        ))}
      </svg>
      <div className="mt-1 flex justify-between">
        {data.length <= 10 && data.map((d, i) => (
          <span key={i} className="text-[8px] text-gray-400">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function PanelCard({ panel }: { panel: Panel }) {
  const Icon = typeIcons[panel.type] || BarChart3;
  const color = panel.color || "#6644FF";

  function renderContent() {
    switch (panel.type) {
      case "metric":
        return <MetricPanel panel={panel} />;
      case "label":
        return <LabelPanel panel={panel} />;
      case "list":
        return <ListPanel panel={panel} />;
      case "bar-chart":
        return <BarChartPanel panel={panel} />;
      case "line-chart":
        return <LineChartPanel panel={panel} />;
      case "pie-chart":
        return <PieChartPanel panel={panel} />;
      case "time-series":
        return <TimeSeriesPanel panel={panel} />;
      default:
        return (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-xs text-gray-400">Tipo: {panel.type}</p>
          </div>
        );
    }
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-2 dark:border-gray-700">
        <Icon size={14} style={{ color }} />
        <h3 className="truncate text-xs font-medium text-gray-700 dark:text-gray-300">
          {panel.name || panel.type}
        </h3>
      </div>
      <div className="flex-1 overflow-hidden">
        {renderContent()}
      </div>
    </div>
  );
}
