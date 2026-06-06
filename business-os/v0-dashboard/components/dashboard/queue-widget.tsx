"use client";

import { useState, useEffect, useCallback } from "react";
import { ListOrdered, RefreshCw, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type QueueStatus = "pending" | "processing" | "completed" | "failed";

interface QueueItem {
  id: string;
  title: string;
  customer: string;
  type: string;
  priority: "high" | "medium" | "low";
  status: QueueStatus;
  elapsed: string;
}

const INITIAL_QUEUE: QueueItem[] = [
  { id: "Q-8821", title: "Order fulfillment",    customer: "Acme Corp",        type: "Order",    priority: "high",   status: "processing", elapsed: "0:42" },
  { id: "Q-8820", title: "Invoice generation",   customer: "Globex Inc.",      type: "Finance",  priority: "high",   status: "processing", elapsed: "1:18" },
  { id: "Q-8819", title: "AI report compile",    customer: "Initech Ltd.",     type: "AI",       priority: "medium", status: "pending",    elapsed: "2:05" },
  { id: "Q-8818", title: "Email campaign send",  customer: "Umbrella Co.",     type: "Marketing",priority: "medium", status: "pending",    elapsed: "2:51" },
  { id: "Q-8817", title: "Data export request",  customer: "Weyland Corp",     type: "Data",     priority: "low",    status: "pending",    elapsed: "3:14" },
  { id: "Q-8816", title: "Webhook retry",        customer: "Soylent Inc.",     type: "System",   priority: "high",   status: "failed",     elapsed: "4:00" },
  { id: "Q-8815", title: "Payment reconcile",    customer: "Momcorp",          type: "Finance",  priority: "low",    status: "pending",    elapsed: "4:37" },
  { id: "Q-8814", title: "Lead scoring update",  customer: "Hooli HQ",         type: "AI",       priority: "medium", status: "pending",    elapsed: "5:02" },
];

const STATUS_CONFIG: Record<QueueStatus, { label: string; icon: React.ElementType; classes: string; dotColor: string }> = {
  processing: { label: "Processing", icon: Loader2,      classes: "bg-accent/15 text-accent",       dotColor: "bg-accent"       },
  pending:    { label: "Pending",    icon: Clock,         classes: "bg-muted text-muted-foreground", dotColor: "bg-muted-foreground" },
  completed:  { label: "Done",       icon: CheckCircle2,  classes: "bg-chart-3/15 text-chart-3",     dotColor: "bg-chart-3"      },
  failed:     { label: "Failed",     icon: AlertCircle,   classes: "bg-destructive/15 text-destructive", dotColor: "bg-destructive" },
};

const PRIORITY_DOT: Record<string, string> = {
  high:   "bg-destructive",
  medium: "bg-chart-5",
  low:    "bg-muted-foreground",
};

function QueueRow({ item, index }: { item: QueueItem; index: number }) {
  const cfg = STATUS_CONFIG[item.status];
  const Icon = cfg.icon;

  return (
    <li
      className={cn(
        "flex items-center gap-3 px-4 py-3 hover:bg-secondary/40 transition-colors border-b border-border/60 last:border-0 animate-slide-in-up",
      )}
      style={{ animationDelay: `${index * 45}ms` }}
    >
      {/* Priority dot */}
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", PRIORITY_DOT[item.priority])} />

      {/* ID + title */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground">{item.id}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-medium">
            {item.type}
          </span>
        </div>
        <p className="text-xs font-medium text-foreground truncate mt-0.5">{item.title}</p>
        <p className="text-[11px] text-muted-foreground truncate">{item.customer}</p>
      </div>

      {/* Elapsed */}
      <span className="text-[10px] font-mono text-muted-foreground shrink-0">{item.elapsed}</span>

      {/* Status badge */}
      <span className={cn("flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-md shrink-0", cfg.classes)}>
        <Icon className={cn("w-3 h-3", item.status === "processing" && "animate-spin")} />
        {cfg.label}
      </span>
    </li>
  );
}

export function QueueWidget() {
  const [items, setItems] = useState<QueueItem[]>(INITIAL_QUEUE);
  const [isLive, setIsLive] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [spinning, setSpinning] = useState(false);

  const refresh = useCallback(() => {
    setSpinning(true);
    // Simulate slight changes on refresh
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        elapsed: item.status === "processing"
          ? `${Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 59)).padStart(2, "0")}`
          : item.elapsed,
      }))
    );
    setLastRefresh(new Date());
    setTimeout(() => setSpinning(false), 600);
  }, []);

  useEffect(() => {
    if (!isLive) return;
    const id = setInterval(refresh, 8000);
    return () => clearInterval(id);
  }, [isLive, refresh]);

  const counts = {
    total:      items.length,
    processing: items.filter((i) => i.status === "processing").length,
    pending:    items.filter((i) => i.status === "pending").length,
    failed:     items.filter((i) => i.status === "failed").length,
  };

  return (
    <section className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
            <ListOrdered className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">Queue Status</p>
            <p className="text-[10px] text-muted-foreground">
              Last updated{" "}
              {lastRefresh.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live toggle */}
          <button
            onClick={() => setIsLive((v) => !v)}
            className={cn(
              "flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full transition-all",
              isLive
                ? "bg-chart-3/15 text-chart-3"
                : "bg-muted text-muted-foreground"
            )}
          >
            <span className="relative flex w-1.5 h-1.5">
              {isLive && (
                <span className="animate-ping-slow absolute inline-flex h-full w-full rounded-full bg-chart-3 opacity-75" />
              )}
              <span className={cn("relative inline-flex rounded-full w-1.5 h-1.5", isLive ? "bg-chart-3" : "bg-muted-foreground")} />
            </span>
            {isLive ? "LIVE" : "PAUSED"}
          </button>

          {/* Refresh */}
          <button
            onClick={refresh}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            aria-label="Refresh queue"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 transition-transform", spinning && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
        {[
          { label: "Processing", count: counts.processing, color: "text-accent" },
          { label: "Pending",    count: counts.pending,    color: "text-muted-foreground" },
          { label: "Failed",     count: counts.failed,     color: "text-destructive" },
        ].map(({ label, count, color }) => (
          <div key={label} className="flex flex-col items-center py-2.5">
            <span className={cn("text-lg font-bold leading-none", color)}>{count}</span>
            <span className="text-[10px] text-muted-foreground mt-0.5">{label}</span>
          </div>
        ))}
      </div>

      {/* Queue list */}
      <div className="overflow-y-auto max-h-[340px]">
        <ul>
          {items.map((item, i) => (
            <QueueRow key={item.id} item={item} index={i} />
          ))}
        </ul>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-secondary/20">
        <span className="text-[11px] text-muted-foreground">
          {counts.total} jobs in queue
        </span>
        <button className="text-[11px] text-primary hover:text-primary/80 font-medium transition-colors">
          View full queue →
        </button>
      </div>
    </section>
  );
}
