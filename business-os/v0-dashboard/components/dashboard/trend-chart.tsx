"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const DATA_7D = [
  { day: "Mon", revenue: 9800,  orders: 142, aiSessions: 89  },
  { day: "Tue", revenue: 11200, orders: 158, aiSessions: 110 },
  { day: "Wed", revenue: 10500, orders: 149, aiSessions: 98  },
  { day: "Thu", revenue: 13400, orders: 187, aiSessions: 143 },
  { day: "Fri", revenue: 14800, orders: 205, aiSessions: 167 },
  { day: "Sat", revenue: 12100, orders: 172, aiSessions: 134 },
  { day: "Sun", revenue: 12520, orders: 177, aiSessions: 152 },
];

const DATA_30D = [
  { day: "Wk 1", revenue: 58400,  orders: 822,  aiSessions: 520  },
  { day: "Wk 2", revenue: 67200,  orders: 949,  aiSessions: 611  },
  { day: "Wk 3", revenue: 71500,  orders: 1014, aiSessions: 703  },
  { day: "Wk 4", revenue: 84320,  orders: 1182, aiSessions: 847  },
];

const DATA_90D = [
  { day: "Jan", revenue: 198000, orders: 2780, aiSessions: 1840 },
  { day: "Feb", revenue: 221000, orders: 3102, aiSessions: 2050 },
  { day: "Mar", revenue: 247000, orders: 3470, aiSessions: 2390 },
];

const RANGE_DATA: Record<string, typeof DATA_7D> = {
  "7D":  DATA_7D,
  "30D": DATA_30D,
  "90D": DATA_90D,
};

type SeriesKey = "revenue" | "orders" | "aiSessions";
const SERIES: { key: SeriesKey; label: string; color: string; gradient: string }[] = [
  { key: "revenue",    label: "Revenue ($)",  color: "oklch(0.62 0.22 290)", gradient: "gradRevenue"    },
  { key: "orders",     label: "Orders",       color: "oklch(0.58 0.2 255)",  gradient: "gradOrders"     },
  { key: "aiSessions", label: "AI Sessions",  color: "oklch(0.72 0.16 195)", gradient: "gradAiSessions" },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2.5 shadow-xl text-xs">
      <p className="font-semibold text-foreground mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-muted-foreground">{p.name}</span>
          </div>
          <span className="font-semibold text-foreground tabular-nums">
            {p.name === "Revenue ($)"
              ? `$${p.value.toLocaleString()}`
              : p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export function TrendChart() {
  const [range, setRange]       = useState<"7D" | "30D" | "90D">("7D");
  const [active, setActive]     = useState<Record<SeriesKey, boolean>>({
    revenue: true, orders: true, aiSessions: true,
  });

  const data = RANGE_DATA[range];

  const toggleSeries = (key: SeriesKey) =>
    setActive((prev) => ({ ...prev, [key]: !prev[key] }));

  const totals = data.reduce(
    (acc, d) => ({
      revenue:    acc.revenue    + d.revenue,
      orders:     acc.orders     + d.orders,
      aiSessions: acc.aiSessions + d.aiSessions,
    }),
    { revenue: 0, orders: 0, aiSessions: 0 }
  );

  return (
    <section className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">Performance Trends</p>
            <p className="text-[10px] text-muted-foreground">Revenue · Orders · AI sessions</p>
          </div>
        </div>

        {/* Range selector */}
        <div className="flex items-center gap-1 bg-secondary/80 p-0.5 rounded-lg">
          {(["7D", "30D", "90D"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={cn(
                "text-xs font-semibold px-3 py-1 rounded-md transition-all",
                range === r
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-border/60">
        {SERIES.map((s) => (
          <button
            key={s.key}
            onClick={() => toggleSeries(s.key)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
              active[s.key]
                ? "border-border bg-secondary/60 text-foreground"
                : "border-transparent bg-transparent text-muted-foreground opacity-50"
            )}
          >
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span>{s.label}</span>
            <span className="font-bold tabular-nums" style={{ color: s.color }}>
              {s.key === "revenue"
                ? `$${(totals[s.key] / 1000).toFixed(0)}k`
                : totals[s.key].toLocaleString()}
            </span>
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.gradient} id={s.gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={s.color} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={s.color} stopOpacity={0.01} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.22 0.02 265)"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: "oklch(0.55 0.04 265)" }}
              tickLine={false}
              axisLine={false}
              dy={6}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "oklch(0.55 0.04 265)" }}
              tickLine={false}
              axisLine={false}
              width={36}
              tickFormatter={(v) =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
              }
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "oklch(0.22 0.02 265)", strokeWidth: 1 }} />

            {SERIES.map((s) =>
              active[s.key] ? (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2}
                  fill={`url(#${s.gradient})`}
                  dot={false}
                  activeDot={{ r: 4, fill: s.color, strokeWidth: 0 }}
                />
              ) : null
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
