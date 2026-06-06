export const services = [
  {
    id: 'chat',
    name: 'AI Chat',
    port: 8108,
    icon: '💬',
    slug: 'chat',
    desc: 'Real-time AI chat with knowledge base integration, webhook receiver, and human escalation',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'image',
    name: 'Image Gen',
    port: 8110,
    icon: '🖼️',
    slug: 'image',
    desc: 'AI image generation via Replicate/SDXL with style presets and batch processing',
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'video',
    name: 'Video Gen',
    port: 8116,
    icon: '🎬',
    slug: 'video',
    desc: 'Multi-provider video generation — WaveSpeed, Minimax, Pika, Runway, Kling fallback',
    color: 'from-rose-500 to-pink-600',
  },
  {
    id: 'social',
    name: 'Social Post',
    port: 8112,
    icon: '📱',
    slug: 'social',
    desc: 'Schedule & auto-post to Facebook, Instagram, LinkedIn, Twitter/X',
    color: 'from-sky-500 to-blue-600',
  },
  {
    id: 'queue',
    name: 'Queue Kiosk',
    port: 8113,
    icon: '🎫',
    slug: 'queue',
    desc: 'Virtual queue management with embedded kiosk display for customer check-in',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'pos',
    name: 'POS System',
    port: 8114,
    icon: '🧾',
    slug: 'pos',
    desc: 'Point-of-sale with payment gateway integration and receipt generation',
    color: 'from-green-500 to-emerald-600',
  },
  {
    id: 'booking',
    name: 'Booking System',
    port: 8115,
    icon: '📅',
    slug: 'booking',
    desc: 'Appointment scheduling with calendar sync, reminders, and availability slots',
    color: 'from-cyan-500 to-teal-600',
  },
  {
    id: 'website',
    name: 'Website Builder',
    port: 8120,
    icon: '🌐',
    slug: 'website',
    desc: 'AI-powered drag-and-drop website builder with section editor & HTML export',
    color: 'from-indigo-500 to-violet-600',
  },
  {
    id: 'wordpress',
    name: 'WordPress Bridge',
    port: 8109,
    icon: '🔌',
    slug: 'wordpress',
    desc: 'WordPress AI auto-update system — content generation, plugin updates, SEO optimization',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    id: 'wpilot',
    name: 'WPilot Engine',
    port: 8118,
    icon: '🤖',
    slug: 'wpilot',
    desc: 'AI WordPress agent — autonomous content creation, site management, and analytics',
    color: 'from-purple-500 to-pink-600',
  },
  {
    id: 'payment',
    name: 'Payment Module',
    port: 8122,
    icon: '💳',
    slug: 'payment',
    desc: 'Payment gateway integration with multiple currency support & invoicing',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'design',
    name: 'AI Design Engine',
    port: 7456,
    icon: '🎨',
    slug: 'design',
    desc: 'Open Design — AI-powered design generation with OpenCode + DeepSeek V4 Flash',
    color: 'from-orange-500 to-red-600',
    healthPath: '/api/agents',  // design's health check-like endpoint
  },
]

async function fetchHealth(service) {
  // For services with a custom health path, check that
  if (service.healthPath) {
    try {
      const res = await fetch(`/api/${service.slug}${service.healthPath}`, { signal: AbortSignal.timeout(4000) })
      if (!res.ok) return { status: 'degraded' }
      const data = await res.json()
      // Check if we got agent data = service is alive
      if (data && (data.agents || Array.isArray(data))) return { status: 'online', data }
      return { status: 'degraded' }
    } catch {
      return { status: 'offline', error: 'Connection failed' }
    }
  }

  // Standard health check through gateway proxy
  try {
    const res = await fetch(`/api/${service.slug}/health`, { signal: AbortSignal.timeout(3000) })
    if (!res.ok) return { status: 'degraded' }
    const data = await res.json()
    return { status: 'online', data }
  } catch {
    // Direct check
    try {
      const res = await fetch(`http://localhost:${service.port}/health`, { signal: AbortSignal.timeout(2000) })
      if (!res.ok) return { status: 'degraded' }
      return { status: 'online', data: await res.json() }
    } catch {
      // Gateway alive?
      try {
        await fetch('/api/gateway/health', { signal: AbortSignal.timeout(2000) })
        return { status: 'degraded' }
      } catch {
        return { status: 'offline', error: 'Gateway unreachable' }
      }
    }
  }
}

export async function checkAllServices() {
  const results = {}
  await Promise.all(services.map(async (svc) => {
    results[svc.id] = await fetchHealth(svc)
  }))
  return results
}

export async function getOpenDesignAgents() {
  try {
    const res = await fetch('/api/design/api/agents', { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}
