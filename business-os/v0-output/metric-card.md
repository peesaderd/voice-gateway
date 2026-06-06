
```tsx
// app/page.tsx
import { Dashboard } from "@/components/dashboard"

export default function Page() {
  return <Dashboard />
}

// ─────────────────────────────────────────────────────────────

// components/dashboard.tsx
"use client"

import { DollarSign, ShoppingCart, Users } from "lucide-react"
import { MetricCard } from "@/components/metric-card"

const metrics = [
  {
    title: "Total Sales",
    value: "$48,295",
    change: 12.5,
    changeLabel: "vs last month",
    icon: DollarSign,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
  },
  {
    title: "Orders",
    value: "2,840",
    change: 8.1,
    changeLabel: "vs last month",
    icon: ShoppingCart,
    iconColor: "text-success",
    iconBg: "bg-success/10",
  },
  {
    title: "Customers",
    value: "11,473",
    change: -2.3,
    changeLabel: "vs last month",
    icon: Users,
    iconColor: "text-warning",
    iconBg: "bg-warning/10",
  },
]

export function Dashboard() {
  return (
    <div className="min-h-screen bg-background font-sans px-6 py-12">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">

        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground text-balance">
            Business Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Performance summary for June 2026
          </p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.title} {...metric} />
          ))}
        </div>

        {/* Footer note */}
        <p className="text-xs text-muted-foreground text-center">
          Data refreshed daily &mdash; last updated today at 08:00 AM
        </p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────

// components/metric-card.tsx
import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string
  change: number
  changeLabel: string
  icon: LucideIcon
  iconColor: string
  iconBg: string
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  iconColor,
  iconBg,
}: MetricCardProps) {
  const isPositive = change >= 0

  return (
    <div className="bg-card rounded-xl border border-border p-6 flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
            {title}
          </span>
          <span className="text-3xl font-semibold text-card-foreground font-sans">
            {value}
          </span>
        </div>
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} strokeWidth={2} />
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <div
          className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
            isPositive
              ? "bg-success/10 text-success"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {isPositive ? "+" : ""}
          {change}%
        </div>
        <span className="text-xs text-muted-foreground">{changeLabel}</span>
      </div>
    </div>
  )
}
```

Three files total: `page.tsx` renders the `Dashboard`, which holds the metrics data array and the grid layout, and `MetricCard` is the reusable primitive that drives icon, value, and trend pill rendering from typed props.

  Preview: https://v0.app/chat/k9FGvEzbI0B

