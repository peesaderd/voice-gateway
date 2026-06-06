"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ListOrdered,
  ShoppingCart,
  Globe,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  Bell,
  HelpCircle,
} from "lucide-react";

interface NavItem {
  icon: React.ElementType;
  label: string;
  badge?: string | number;
}

const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: ListOrdered,     label: "Queue",           badge: 12 },
  { icon: ShoppingCart,    label: "Orders",           badge: 3  },
  { icon: Globe,           label: "Website Builder"             },
  { icon: BarChart3,       label: "Analytics"                   },
  { icon: Settings,        label: "Settings"                    },
];

const SYSTEM_ITEMS: NavItem[] = [
  { icon: Bell,        label: "Notifications", badge: 5 },
  { icon: HelpCircle,  label: "Help & Support"          },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  activeItem: string;
  onItemClick: (label: string) => void;
}

export function Sidebar({ collapsed, onToggle, activeItem, onItemClick }: SidebarProps) {
  return (
    <aside
      className={cn(
        "relative flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out shrink-0 z-20",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* ── Logo ── */}
      <div className="flex items-center h-16 px-4 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary glow-purple shrink-0">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-foreground tracking-tight truncate leading-tight">
                Business OS
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest truncate">
                Platform
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Main Nav ── */}
      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        {!collapsed && (
          <p className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
            Main Menu
          </p>
        )}

        <ul className="flex flex-col gap-0.5 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.label;
            return (
              <li key={item.label}>
                <button
                  onClick={() => onItemClick(item.label)}
                  className={cn(
                    "group relative flex items-center w-full gap-3 rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    collapsed ? "px-0 py-2.5 justify-center" : "px-2.5 py-2.5 justify-start",
                    isActive
                      ? "bg-purple-soft text-foreground"
                      : "text-sidebar-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full" />
                  )}
                  <Icon
                    className={cn(
                      "shrink-0 transition-colors",
                      collapsed ? "w-5 h-5" : "w-[18px] h-[18px]",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            "ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none shrink-0",
                            isActive
                              ? "bg-primary/25 text-primary"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {collapsed && item.badge !== undefined && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {!collapsed && (
          <>
            <p className="px-4 mt-6 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
              System
            </p>
            <ul className="flex flex-col gap-0.5 px-2">
              {SYSTEM_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeItem === item.label;
                return (
                  <li key={item.label}>
                    <button
                      onClick={() => onItemClick(item.label)}
                      className={cn(
                        "group flex items-center w-full gap-3 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                        isActive
                          ? "bg-purple-soft text-foreground"
                          : "text-sidebar-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <Icon
                        className={cn(
                          "w-[18px] h-[18px] shrink-0 transition-colors",
                          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center bg-muted text-muted-foreground shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </nav>

      {/* ── User Profile ── */}
      <div className="border-t border-sidebar-border p-3 shrink-0">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div
            className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.62 0.22 290), oklch(0.58 0.2 255))",
            }}
          >
            AK
          </div>
          {!collapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-foreground truncate leading-tight">
                Alex Kim
              </p>
              <p className="text-[11px] text-muted-foreground truncate">Administrator</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Collapse Toggle ── */}
      <button
        onClick={onToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "absolute top-[70px] flex items-center justify-center w-5 h-5 rounded-full border border-sidebar-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-all z-30",
          collapsed ? "left-[52px]" : "left-[236px]"
        )}
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  );
}
