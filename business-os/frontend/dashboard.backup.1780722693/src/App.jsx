import React, { useState, useEffect, useCallback } from 'react'
import { Routes, Route, NavLink, useParams, useNavigate } from 'react-router-dom'
import { services, checkAllServices, getOpenDesignAgents } from './services'

// ─── Icons ────────────────────────────────────────────────────────
function IconMenu()  { return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg> }
function IconX()     { return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> }
function IconRefresh() { return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg> }

// ─── Color utilities ──────────────────────────────────────────────
const HUE = { green:'#10b981', violet:'#8b5cf6', rose:'#f43f5e', blue:'#3b82f6', amber:'#f59e0b', cyan:'#06b6d4', indigo:'#6366f1', emerald:'#34d399', purple:'#a855f7', orange:'#f97316', red:'#ef4444' }

// ─── Sidebar ──────────────────────────────────────────────────────
function Sidebar({ services, statuses, open, onClose }) {
  const nlc = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
      isActive ? 'bg-gray-700/60 text-white font-medium' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
    }`

  const dotColor = (id) => {
    const s = statuses[id]
    if (!s || s.status === 'offline') return 'bg-red-500'
    if (s.status === 'degraded') return 'bg-amber-400'
    return 'bg-emerald-400'
  }

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}
      <aside className={`fixed lg:sticky top-0 left-0 z-30 h-screen w-60 bg-gray-900/90 backdrop-blur border-r border-gray-800 flex flex-col shrink-0 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-800">
          <div>
            <h1 className="text-sm font-bold tracking-tight">Business OS</h1>
            <p className="text-[10px] text-gray-500">Admin Dashboard</p>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-gray-800 rounded"><IconX /></button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          <NavLink to="/" end className={nlc}>
            <span className="text-base w-5 text-center">📊</span>
            <span>Overview</span>
          </NavLink>

          <div className="text-[10px] uppercase text-gray-600 font-semibold tracking-wider px-3 pt-4 pb-1">Services</div>
          {services.map((s) => (
            <NavLink key={s.id} to={`/${s.id}`} className={nlc}>
              <span className="text-base w-5 text-center">{s.icon}</span>
              <span className="truncate flex-1">{s.name}</span>
              <span className={`w-2 h-2 rounded-full ${dotColor(s.id)}`} />
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-800 text-[10px] text-gray-600 text-center">
          Business OS v1.0.0 · 12 Services
        </div>
      </aside>
    </>
  )
}

// ─── Status Badge ─────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    online:   { label: 'Online',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
    degraded: { label: 'Degraded', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
    offline:  { label: 'Offline',  cls: 'bg-red-500/15 text-red-400 border-red-500/25' },
  }
  const entry = map[status] || { label: 'Unknown', cls: 'bg-gray-700/20 text-gray-400 border-gray-700' }
  const dot = status === 'online' ? 'bg-emerald-400' : status === 'degraded' ? 'bg-amber-400' : status === 'offline' ? 'bg-red-400' : 'bg-gray-500'
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border ${entry.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {entry.label}
    </span>
  )
}

// ─── Page Header ──────────────────────────────────────────────────
function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

// ─── Stat Card ────────────────────────────────────────────────────
function StatCard({ label, value, color = 'text-white', icon }) {
  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex items-center gap-3">
      {icon && <span className="text-2xl">{icon}</span>}
      <div>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

// ─── Service Card ─────────────────────────────────────────────────
function ServiceCard({ service, health }) {
  const navigate = useNavigate()
  const st = health?.status || 'unknown'
  return (
    <div
      onClick={() => navigate(`/${service.id}`)}
      className="group bg-gray-900/60 border border-gray-800 hover:border-gray-700/80 rounded-xl p-4 cursor-pointer transition-all hover:bg-gray-900/80"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{service.icon}</span>
          <div>
            <h3 className="font-semibold text-sm group-hover:text-white transition-colors">{service.name}</h3>
            <p className="text-xs text-gray-500 font-mono">:{service.port}</p>
          </div>
        </div>
        <StatusBadge status={st} />
      </div>
      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{service.desc}</p>
    </div>
  )
}

// ─── Agent Badge ──────────────────────────────────────────────────
function AgentBadge({ agent }) {
  if (!agent) return null
  const online = agent.available
  const modelCount = agent.models?.length || 0
  return (
    <div className={`bg-gray-900/60 border rounded-xl p-4 ${online ? 'border-gray-700/60' : 'border-gray-800/60'}`}>
      <div className="flex items-center gap-3 mb-2">
        <span className={`w-2.5 h-2.5 rounded-full ${online ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]' : 'bg-gray-600'}`} />
        <div>
          <span className="text-sm font-semibold">{agent.name}</span>
          {agent.version && <span className="text-xs text-gray-600 ml-2">v{agent.version}</span>}
        </div>
        <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${online ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-700/20 text-gray-500'}`}>
          {agent.id}
        </span>
      </div>
      <div className="flex gap-3 text-xs text-gray-500">
        <span>{modelCount} models</span>
        <span className="font-mono">{agent.path?.split('/').pop()}</span>
        {online && <span className="text-emerald-400/70">● active</span>}
      </div>
    </div>
  )
}

// ─── Overview Page ────────────────────────────────────────────────
function Overview({ services, statuses, onRefresh, openDesignData }) {
  const online = services.filter((s) => statuses[s.id]?.status === 'online').length
  const degraded = services.filter((s) => statuses[s.id]?.status === 'degraded').length
  const offline = services.filter((s) => statuses[s.id]?.status === 'offline').length

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard Overview" subtitle="Service health monitoring">
        <button onClick={onRefresh} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
          <IconRefresh /> Refresh
        </button>
      </PageHeader>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Services" value={services.length} color="text-white" icon="⚙️" />
        <StatCard label="Online" value={online} color="text-emerald-400" icon="🟢" />
        <StatCard label="Degraded" value={degraded} color="text-amber-400" icon="🟡" />
        <StatCard label="Offline" value={offline} color="text-red-400" icon="🔴" />
      </div>

      {/* AI Agent Status — if Open Design */}
      {openDesignData?.agents && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 mb-3">AI Agents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {openDesignData.agents.filter(a => a.available).slice(0, 6).map(a => (
              <AgentBadge key={a.id} agent={a} />
            ))}
          </div>
        </div>
      )}

      {/* Service Grid */}
      <div>
        <h2 className="text-sm font-semibold text-gray-400 mb-3">All Services</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} health={statuses[s.id]} />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Service Detail Page ──────────────────────────────────────────
function ServiceDetail({ services, statuses, openDesignData }) {
  const { id } = useParams()
  const service = services.find((s) => s.id === id)
  const navigate = useNavigate()

  if (!service) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-medium">Service not found</p>
        <button onClick={() => navigate('/')} className="mt-3 text-sm text-blue-400 hover:underline">Back to overview</button>
      </div>
    )
  }

  const health = statuses[id]
  const st = health?.status || 'unknown'
  const statusLabel = st === 'online' ? 'Online' : st === 'degraded' ? 'Degraded' : st === 'offline' ? 'Offline' : 'Unknown'

  // Get agents for design service
  const agents = id === 'design' && openDesignData?.agents ? openDesignData.agents : null

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/')} className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-500 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-3xl">{service.icon}</span>
        <div className="flex-1">
          <h1 className="text-xl font-bold">{service.name}</h1>
          <p className="text-sm text-gray-500">
            <code className="text-gray-400">{service.slug}</code> · Port <code className="text-gray-400">{service.port}</code>
          </p>
        </div>
        <StatusBadge status={st} />
      </div>

      {/* Detail Card */}
      <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-300">Service Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
          {[
            ['Status', statusLabel, st === 'online' ? 'text-emerald-400' : st === 'degraded' ? 'text-amber-400' : 'text-red-400'],
            ['Port', String(service.port), 'text-gray-300'],
            ['API Path', `/api/gateway/${service.slug}`, 'text-blue-400 font-mono'],
          ].map(([k, v, c]) => (
            <div key={k} className="flex flex-col p-3 bg-gray-800/40 rounded-lg">
              <span className="text-gray-500 text-xs">{k}</span>
              <span className={`${c || 'text-gray-300'} font-mono text-sm mt-0.5`}>{v}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-400 leading-relaxed">{service.desc}</p>
      </div>

      {/* Open Design — Agent Details */}
      {agents && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-400">Available AI Agents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {agents.filter(a => a.available).map(a => (
              <div key={a.id} className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.4)]" />
                  <span className="font-semibold text-sm">{a.name}</span>
                  {a.version && <span className="text-[10px] text-gray-600 font-mono">v{a.version}</span>}
                </div>
                <p className="text-xs text-gray-500 font-mono mb-2">{a.path}</p>
                <p className="text-xs text-gray-500">
                  {a.models?.length || 0} models available
                </p>
                {/* Show key models */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {a.models?.filter(m => m.id !== 'default').slice(0, 6).map(m => (
                    <span key={m.id} className="text-[10px] px-1.5 py-0.5 bg-gray-800 rounded text-gray-400 font-mono truncate max-w-[140px]">
                      {m.id}
                    </span>
                  ))}
                  {a.models?.length > 7 && <span className="text-[10px] text-gray-600 px-1">+{a.models.length - 7} more</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Link to service */}
      <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-500 mb-2">Quick Links</p>
        <a
          href={`/${service.slug === 'design' ? 'design' : ''}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-400 hover:underline"
        >
          Open {service.name} ↗
        </a>
      </div>
    </div>
  )
}

// ─── App Root ─────────────────────────────────────────────────────
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [statuses, setStatuses] = useState({})
  const [openDesignData, setOpenDesignData] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    const [healthResults, odData] = await Promise.all([
      checkAllServices(),
      getOpenDesignAgents(),
    ])
    setStatuses(healthResults)
    if (odData) setOpenDesignData(odData)
    setLoading(false)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const iv = setInterval(refresh, 30000)
    return () => clearInterval(iv)
  }, [refresh])

  return (
    <div className="flex min-h-screen">
      <Sidebar services={services} statuses={statuses} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur border-b border-gray-800 px-4 py-2.5 flex items-center gap-3 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-1 hover:bg-gray-800 rounded"><IconMenu /></button>
          <div>
            <h1 className="text-sm font-bold">Business OS</h1>
            <p className="text-[10px] text-gray-500">Admin Dashboard</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className={`text-xs ${loading ? 'text-gray-500' : 'text-emerald-400'}`}>
              {loading ? 'scanning…' : 'live'}
            </span>
            <span className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-gray-600' : 'bg-emerald-400'}`} />
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Routes>
            <Route path="/" element={
              <Overview services={services} statuses={statuses} onRefresh={refresh} openDesignData={openDesignData} />
            } />
            <Route path="/:id" element={
              <ServiceDetail services={services} statuses={statuses} openDesignData={openDesignData} />
            } />
          </Routes>
        </main>
      </div>
    </div>
  )
}
