"use client";

import { Cpu, Wifi, HardDrive, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatItem {
  label: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  bar: number; // 0-100
  barColor: string;
  status: "healthy" | "warning" | "critical";
}

const STATS: StatItem[] = [
  {
    label: "API Uptime",
    value: "99.97%",
    sub: "Last 30 days",
    icon: Wifi,
    iconBg: "bg-chart-3/15",
    iconColor: "text-chart-3",
    bar: 99.97,
    barColor: "bg-chart-3",
    status: "healthy",
  },
  {
    label: "CPU Usage",
    value: "34%",
    sub: "4 of 8 cores active",
    icon: Cpu,
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    bar: 34,
    barColor: "bg-accent",
    status: "healthy",
  },
  {
    label: "Storage",
    value: "68%",
    sub: "340 GB of 500 GB used",
    icon: HardDrive,
    iconBg: "bg-chart-5/15",
    iconColor: "text-chart-5",
    bar: 68,
    barColor: "bg-chart-5",
    status: "warning",
  },
  {
    label: "Security",
    value: "A+",
    sub: "Zero incidents this month",
    icon: Shield,
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
    bar: 100,
    barColor: "bg-primary",
    status: "healthy",
  },
];

const STATUS_COLOR: Record<StatItem["status"], string> = {
  healthy:  "text-chart-3",
  warning:  "text-chart-5",
  critical: "text-destructive",
};

export function QuickStats() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {STATS.map((s) => {
        const Icon = s.icon;
        return (
          <article
            key={s.label}
            className="flex flex-col gap-3 p-4 rounded-xl border border-border bg-card card-hover"
          >
            <div className="flex items-center justify-between">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", s.iconBg)}>
                <Icon className={cn("w-4 h-4", s.iconColor)} />
              </div>
              <span
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wider",
                  STATUS_COLOR[s.status]
                )}
              >
                {s.status}
              </span>
            </div>

            <div>
              <p className="text-xl font-bold text-foreground tracking-tight">{s.value}</p>
              <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
              <p className="text-[11px] text-muted-foreground/70 mt-0.5">{s.sub}</p>
            </div>

            {/* Progress bar */}
            <div className="h-1 rounded-full bg-secondary overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-700", s.barColor)}
                style={{ width: `${s.bar}%` }}
              />
            </div>
          </article>
        );
      })}
    </section>
  );
}
