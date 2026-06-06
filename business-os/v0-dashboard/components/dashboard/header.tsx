"use client";

import { useState } from "react";
import {
  Bell,
  Search,
  Command,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NOTIFICATIONS = [
  {
    id: 1,
    title: "New order received",
    body: "Order #4821 from Acme Corp — $349",
    time: "2m ago",
    dot: "bg-accent",
    unread: true,
  },
  {
    id: 2,
    title: "Queue spike detected",
    body: "Queue length exceeded threshold of 15",
    time: "11m ago",
    dot: "bg-destructive",
    unread: true,
  },
  {
    id: 3,
    title: "AI session completed",
    body: "Analytics report generated successfully",
    time: "1h ago",
    dot: "bg-chart-3",
    unread: false,
  },
  {
    id: 4,
    title: "Revenue milestone",
    body: "$50k MRR achieved this month",
    time: "3h ago",
    dot: "bg-primary",
    unread: false,
  },
  {
    id: 5,
    title: "Deployment successful",
    body: "Website Builder v2.4.1 pushed live",
    time: "5h ago",
    dot: "bg-chart-4",
    unread: false,
  },
];

interface HeaderProps {
  pageTitle: string;
}

export function Header({ pageTitle }: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unread = NOTIFICATIONS.filter((n) => n.unread).length;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const closeAll = () => {
    setNotifOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="relative flex items-center h-16 px-6 gap-4 border-b border-border bg-card/60 backdrop-blur-md shrink-0 z-10">

      {/* ── Left: Title ── */}
      <div className="flex-1 min-w-0">
        <h1 className="text-sm font-semibold text-foreground leading-tight truncate">
          {pageTitle}
        </h1>
        <p className="text-[11px] text-muted-foreground leading-tight truncate">{today}</p>
      </div>

      {/* ── Center: Search ── */}
      <div className="relative hidden md:flex items-center w-72">
        <Search className="absolute left-3 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        <input
          type="search"
          placeholder="Search orders, customers, analytics…"
          className={cn(
            "w-full h-9 pl-9 pr-12 text-sm rounded-lg border border-border bg-secondary text-foreground",
            "placeholder:text-muted-foreground/60",
            "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50",
            "transition-all duration-150"
          )}
        />
        <span className="absolute right-2.5 flex items-center gap-0.5 pointer-events-none">
          <Command className="w-3 h-3 text-muted-foreground/50" />
          <span className="text-[10px] font-mono text-muted-foreground/50">K</span>
        </span>
      </div>

      {/* ── Right: Actions ── */}
      <div className="flex items-center gap-1.5 shrink-0">

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            aria-label={`Notifications — ${unread} unread`}
          >
            <Bell className="w-[18px] h-[18px]" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 flex items-center justify-center w-[16px] h-[16px] rounded-full bg-primary text-[9px] font-bold text-white leading-none">
                {unread}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-[340px] bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-slide-in-up z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <span className="text-sm font-semibold text-foreground">Notifications</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-soft text-primary font-semibold">
                  {unread} unread
                </span>
              </div>
              <ul className="max-h-[280px] overflow-y-auto divide-y divide-border">
                {NOTIFICATIONS.map((n) => (
                  <li
                    key={n.id}
                    className={cn(
                      "flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-secondary/50 transition-colors",
                      n.unread && "bg-primary/[0.04]"
                    )}
                  >
                    <span className={cn("mt-1.5 w-2 h-2 rounded-full shrink-0", n.dot)} />
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-xs font-medium truncate", n.unread ? "text-foreground" : "text-foreground/70")}>
                        {n.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">{n.body}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground/60 shrink-0 mt-0.5 font-mono">
                      {n.time}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="px-4 py-2.5 border-t border-border text-center">
                <button className="text-[11px] text-primary hover:text-primary/80 transition-colors font-medium">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-border mx-0.5" />

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-secondary transition-all"
            aria-label="User menu"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{
                background: "linear-gradient(135deg, oklch(0.62 0.22 290), oklch(0.58 0.2 255))",
              }}
            >
              AK
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-foreground">Alex Kim</p>
              <p className="text-[10px] text-muted-foreground">Admin</p>
            </div>
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 text-muted-foreground transition-transform duration-200",
                profileOpen && "rotate-180"
              )}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-52 bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-slide-in-up z-50">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Alex Kim</p>
                <p className="text-[11px] text-muted-foreground">alex@businessos.io</p>
              </div>
              <ul className="py-1.5">
                {[
                  { icon: User,     label: "My Profile"   },
                  { icon: Settings, label: "Preferences"  },
                  { icon: Zap,      label: "Upgrade Plan" },
                ].map(({ icon: Icon, label }) => (
                  <li key={label}>
                    <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground transition-colors">
                      <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border py-1.5">
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors">
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click-away overlay */}
      {(notifOpen || profileOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} aria-hidden="true" />
      )}
    </header>
  );
}
