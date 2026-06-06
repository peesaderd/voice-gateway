"use client";

import { useState } from "react";
import { Sidebar }      from "@/components/dashboard/sidebar";
import { Header }       from "@/components/dashboard/header";
import { MetricCards }  from "@/components/dashboard/metric-cards";
import { QueueWidget }  from "@/components/dashboard/queue-widget";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { TrendChart }   from "@/components/dashboard/trend-chart";
import { QuickStats }   from "@/components/dashboard/quick-stats";

const PAGE_TITLES: Record<string, string> = {
  Dashboard:         "Overview",
  Queue:             "Queue Management",
  Orders:            "Orders",
  "Website Builder": "Website Builder",
  Analytics:         "Analytics",
  Settings:          "Settings",
  Notifications:     "Notifications",
  "Help & Support":  "Help & Support",
};

export default function DashboardPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeItem,       setActiveItem]       = useState("Dashboard");

  const pageTitle = PAGE_TITLES[activeItem] ?? activeItem;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background grid-dot-pattern">
      {/* ── Sidebar ── */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
        activeItem={activeItem}
        onItemClick={setActiveItem}
      />

      {/* ── Main column ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <Header pageTitle={pageTitle} />

        {/* Scrollable content */}
        <main
          className="flex-1 overflow-y-auto p-6 space-y-6"
          aria-label="Dashboard content"
        >
          {activeItem === "Dashboard" && (
            <>
              {/* Row 1 — Metric cards */}
              <MetricCards />

              {/* Row 2 — System quick stats */}
              <QuickStats />

              {/* Row 3 — Trend chart (full width) */}
              <TrendChart />

              {/* Row 4 — Queue + Activity */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <QueueWidget />
                <ActivityFeed />
              </div>
            </>
          )}

          {activeItem !== "Dashboard" && (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center">
                <span className="text-2xl text-primary font-bold">
                  {pageTitle.charAt(0)}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{pageTitle}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  This section is under construction. Select{" "}
                  <button
                    onClick={() => setActiveItem("Dashboard")}
                    className="text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
                  >
                    Dashboard
                  </button>{" "}
                  to view the full overview.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
