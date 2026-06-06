"use client";

import { useState } from "react";
import {
  Activity,
  ShoppingCart,
  Bot,
  Globe,
  DollarSign,
  AlertTriangle,
  UserPlus,
  Settings,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ActivityCategory = "all" | "orders" | "ai" | "system" | "revenue";

interface ActivityEvent {
  id: number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  timestamp: string;
  relativeTime: string;
  category: Exclude<ActivityCategory, "all">;
  badge?: string;
  badgeColor?: string;
}

const EVENTS: ActivityEvent[] = [
  {
    id: 1,
    icon: ShoppingCart,
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    title: "Order #4821 placed",
    description: "Acme Corp — $349.00 · 3 items",
    timestamp: "10:42 AM",
    relativeTime: "2m ago",
    category: "orders",
    badge: "New",
    badgeColor: "bg-accent/20 text-accent",
  },
  {
    id: 2,
    icon: Bot,
    iconBg: "bg-chart-3/15",
    iconColor: "text-chart-3",
    title: "AI session completed",
    description: "Customer support — resolved in 1m 22s",
    timestamp: "10:38 AM",
    relativeTime: "6m ago",
    category: "ai",
  },
  {
    id: 3,
    icon: DollarSign,
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
    title: "Payment received",
    description: "Globex Inc. — $1,204.50 cleared",
    timestamp: "10:29 AM",
    relativeTime: "15m ago",
    category: "revenue",
    badge: "+$1.2k",
    badgeColor: "bg-chart-3/15 text-chart-3",
  },
  {
    id: 4,
    icon: AlertTriangle,
    iconBg: "bg-destructive/15",
    iconColor: "text-destructive",
    title: "Queue spike detected",
    description: "Queue length hit 18 — auto-scaled workers",
    timestamp: "10:21 AM",
    relativeTime: "23m ago",
    category: "system",
    badge: "Alert",
    badgeColor: "bg-destructive/15 text-destructive",
  },
  {
    id: 5,
    icon: Globe,
    iconBg: "bg-purple/15",
    iconColor: "text-primary",
    title: "Website deployed",
    description: "Website Builder — v2.4.1 pushed live",
    timestamp: "10:05 AM",
    relativeTime: "39m ago",
    category: "system",
  },
  {
    id: 6,
    icon: UserPlus,
    iconBg: "bg-chart-2/15",
    iconColor: "text-chart-2",
    title: "New customer signup",
    description: "Hooli HQ — Enterprise tier",
    timestamp: "09:52 AM",
    relativeTime: "52m ago",
    category: "revenue",
    badge: "Enterprise",
    badgeColor: "bg-primary/20 text-primary",
  },
  {
    id: 7,
    icon: ShoppingCart,
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    title: "Order #4820 fulfilled",
    description: "Umbrella Co. — shipped via FedEx",
    timestamp: "09:41 AM",
    relativeTime: "1h ago",
    category: "orders",
  },
  {
    id: 8,
    icon: Bot,
    iconBg: "bg-chart-3/15",
    iconColor: "text-chart-3",
    title: "AI analytics report ready",
    description: "Weekly summary — 24 insights generated",
    timestamp: "09:15 AM",
    relativeTime: "1h ago",
    category: "ai",
  },
  {
    id: 9,
    icon: Settings,
    iconBg: "bg-muted",
    iconColor: "text-muted-foreground",
    title: "System config updated",
    description: "Webhook retry policy changed by admin",
    timestamp: "08:50 AM",
    relativeTime: "2h ago",
    category: "system",
  },
  {
    id: 10,
    icon: DollarSign,
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
    title: "Subscription renewed",
    description: "Initech Ltd. — Pro plan · $299/mo",
    timestamp: "08:22 AM",
    relativeTime: "2h ago",
    category: "revenue",
  },
];

const FILTERS: { id: ActivityCategory; label: string }[] = [
  { id: "all",     label: "All"     },
  { id: "orders",  label: "Orders"  },
  { id: "revenue", label: "Revenue" },
  { id: "ai",      label: "AI"      },
  { id: "system",  label: "System"  },
];

export function ActivityFeed() {
  const [activeFilter, setActiveFilter] = useState<ActivityCategory>("all");
  const [expanded, setExpanded] = useState(false);

  const filtered =
    activeFilter === "all"
      ? EVENTS
      : EVENTS.filter((e) => e.category === activeFilter);

  const visible = expanded ? filtered : filtered.slice(0, 6);

  return (
    <section className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
            <Activity className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">Recent Activity</p>
            <p className="text-[10px] text-muted-foreground">Live event stream</p>
          </div>
        </div>
        <button className="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
          <Filter className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 px-4 py-2.5 border-b border-border overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setActiveFilter(f.id)}
            className={cn(
              "shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full transition-all",
              activeFilter === f.id
                ? "bg-purple-soft text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Event list */}
      <ul className="divide-y divide-border/60 overflow-y-auto">
        {visible.map((event, i) => {
          const Icon = event.icon;
          return (
            <li
              key={event.id}
              className="flex items-start gap-3 px-4 py-3 hover:bg-secondary/30 transition-colors cursor-default animate-slide-in-up"
              style={{ animationDelay: `${i * 35}ms` }}
            >
              {/* Icon */}
              <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5", event.iconBg)}>
                <Icon className={cn("w-3.5 h-3.5", event.iconColor)} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-semibold text-foreground truncate leading-tight">
                    {event.title}
                  </p>
                  {event.badge && (
                    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0", event.badgeColor)}>
                      {event.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5 leading-tight">
                  {event.description}
                </p>
              </div>

              {/* Time */}
              <div className="text-right shrink-0">
                <p className="text-[10px] font-mono text-muted-foreground/70">{event.timestamp}</p>
                <p className="text-[10px] text-muted-foreground/50">{event.relativeTime}</p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Footer */}
      {filtered.length > 6 && (
        <div className="px-4 py-2.5 border-t border-border text-center">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-[11px] text-primary hover:text-primary/80 font-medium transition-colors"
          >
            {expanded ? "Show less" : `Show ${filtered.length - 6} more events`}
          </button>
        </div>
      )}
    </section>
  );
}
