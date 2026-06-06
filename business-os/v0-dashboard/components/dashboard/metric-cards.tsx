"use client";

import { useState, useEffect } from "react";
import {
  DollarSign,
  ShoppingCart,
  ListOrdered,
  Bot,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Metric {
  id: string;
  label: string;
  value: string;
  rawValue: number;
  change: number; // percent change, positive = up
  period: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accentColor: string;
  prefix?: string;
  suffix?: string;
}

const METRICS: Metric[] = [
  {
    id: "revenue",
    label: "Total Revenue",
    value: "$84,320",
    rawValue: 84320,
    change: 12.4,
    period: "vs last month",
    icon: DollarSign,
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
    accentColor: "from-primary/20 to-transparent",
    prefix: "$",
  },
  {
    id: "orders",
    label: "Total Orders",
    value: "2,847",
    rawValue: 2847,
    change: 8.1,
    period: "vs last month",
    icon: ShoppingCart,
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    accentColor: "from-accent/20 to-transparent",
  },
  {
    id: "queue",
    label: "Queue Length",
    value: "14",
    rawValue: 14,
    change: -3.2,
    period: "vs last hour",
    icon: ListOrdered,
    iconBg: "bg-chart-5/15",
    iconColor: "text-chart-5",
    accentColor: "from-chart-5/20 to-transparent",
  },
  {
    id: "ai",
    label: "AI Sessions",
    value: "1,293",
    rawValue: 1293,
    change: 24.7,
    period: "vs last week",
    icon: Bot,
    iconBg: "bg-chart-3/15",
    iconColor: "text-chart-3",
    accentColor: "from-chart-3/20 to-transparent",
  },
];

function SparkLine({ positive }: { positive: boolean }) {
  const points = positive
    ? [30, 25, 28, 20, 18, 22, 15, 12, 16, 10, 8, 5]
    : [5, 8, 6, 10, 7, 12, 10, 14, 11, 16, 13, 18];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const w = 80;
  const h = 28;
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * w;
    const y = h - ((p - min) / range) * h;
    return `${x},${y}`;
  });
  const d = `M ${coords.join(" L ")}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true">
      <path
        d={d}
        stroke={positive ? "oklch(0.62 0.22 290)" : "oklch(0.54 0.22 27)"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  const isPositive = metric.change > 0;
  const isNeutral = metric.change === 0;
  const TrendIcon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown;

  return (
    <article
      className={cn(
        "relative flex flex-col gap-4 p-5 rounded-xl border border-border bg-card overflow-hidden card-hover",
        "transition-all duration-300",
        animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      )}
    >
      {/* Background gradient accent */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-px bg-gradient-to-r",
          metric.accentColor
        )}
      />

      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {metric.label}
          </p>
          <p className="text-2xl font-bold text-foreground tracking-tight leading-none">
            {metric.value}
          </p>
        </div>
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", metric.iconBg)}>
          <metric.icon className={cn("w-5 h-5", metric.iconColor)} />
        </div>
      </div>

      {/* Bottom row */}
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded-md",
              isNeutral
                ? "bg-muted text-muted-foreground"
                : isPositive
                ? "bg-chart-3/15 text-chart-3"
                : "bg-destructive/15 text-destructive"
            )}
          >
            <TrendIcon className="w-3 h-3" />
            {Math.abs(metric.change)}%
          </span>
          <span className="text-[11px] text-muted-foreground">{metric.period}</span>
        </div>
        <SparkLine positive={isPositive} />
      </div>
    </article>
  );
}

export function MetricCards() {
  return (
    <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {METRICS.map((metric) => (
        <MetricCard key={metric.id} metric={metric} />
      ))}
    </section>
  );
}
