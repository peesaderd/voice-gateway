// ============================================================
// bos-live-stream — AI Live Streaming Module
// ============================================================
// Express service that manages:
//   - RAG API proxy (→ Python backend port 8188)
//   - OBS WebSocket (for overlay comments/replies)
//   - Live Simulator (offline testing)
//   - Platform connector lifecycle (TikTok/Facebook/YouTube)
//   - Multi-tenant knowledge base management
// ============================================================

require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const http = require('http');
const { WebSocketServer } = require('ws');

// ─── Config ──────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || '8191', 10);
const RAG_API_URL = process.env.RAG_API_URL || 'http://localhost:8188';
const LIVE_DIR = process.env.LIVE_STREAM_DIR || '/opt/tiktok-ai-bridge';
const OBS_WS_PORT = parseInt(process.env.OBS_WS_PORT || '8190', 10);
const OVERLAY_PORT = parseInt(process.env.OVERLAY_PORT || '8888', 10);

const app = express();
const server = http.createServer(app);

// ─── Sub-process tracker ──────────────────────────────────

const processes = {
  obsWs: null,       // OBS WebSocket server (pid)
  simulator: null,   // Live simulator (pid)
  overlayHttp: null, // Overlay HTTP server (pid)
  listener: null,    // TikTok/Facebook listener (pid)
};

// ─── Middleware ──────────────────────────────────────────

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan(':method :url :status :response-time ms', {
  skip: (req) => req.path === '/health',
}));

// Request ID
app.use((req, res, next) => {
  req.id = req.headers['x-request-id'] || crypto.randomUUID().slice(0, 8);
  res.setHeader('X-Request-Id', req.id);
  next();
});

// ─── OBS WebSocket ──────────────────────────────────────

// WebSocket server for OBS overlay (realtime comments/replies)
const wss = new WebSocketServer({ server, path: '/ws/obs' });
const obsConnections = new Set();

wss.on('connection', (ws, req) => {
  obsConnections.add(ws);
  console.log(`[OBS] Client connected (${obsConnections.size} total)`);

  ws.on('close', () => {
    obsConnections.delete(ws);
    console.log(`[OBS] Client disconnected (${obsConnections.size} remaining)`);
  });

  ws.on('error', (err) => {
    obsConnections.delete(ws);
    console.warn(`[OBS] Connection error: ${err.message}`);
  });
});

// Broadcast to all OBS overlay clients
function broadcastToOBS(data) {
  const msg = JSON.stringify(data);
  let count = 0;
  for (const ws of obsConnections) {
    if (ws.readyState === 1) { // WebSocket.OPEN
      ws.send(msg);
      count++;
    }
  }
  return count;
}

// Also listen on old port 8190 for backward compat with existing overlay HTML
const legacyWss = new WebSocketServer({ port: OBS_WS_PORT });
legacyWss.on('connection', (ws) => {
  obsConnections.add(ws);
  ws.on('close', () => obsConnections.delete(ws));
  ws.on('error', () => obsConnections.delete(ws));
});
console.log(`[OBS] Legacy WS on ws://0.0.0.0:${OBS_WS_PORT}`);

// ─── Platform Connections ─────────────────────────────────

const platformConnections = {
  tiktok: { status: 'disconnected', username: null, started_at: null },
  facebook: { status: 'disconnected', page: null },
  youtube: { status: 'disconnected', channel: null },
};

// ─── Stats ────────────────────────────────────────────────

const stats = {
  comments_total: 0,
  replies_total: 0,
  gifts_total: 0,
  likes_total: 0,
  join_total: 0,
  started_at: new Date().toISOString(),
};

// ─── RAG Proxy ────────────────────────────────────────────

const ragProxy = createProxyMiddleware({
  target: RAG_API_URL,
  changeOrigin: true,
  proxyTimeout: 60000,
  timeout: 60000,
  on: {
    proxyReq: (proxyReq, req) => {
      if (req.body) {
        const body = JSON.stringify(req.body);
        proxyReq.setHeader('Content-Type', 'application/json');
        proxyReq.setHeader('Content-Length', Buffer.byteLength(body));
        proxyReq.write(body);
      }
    },
    proxyRes: (proxyRes, req) => {
      proxyRes.headers['x-request-id'] = req.id;
    },
    error: (err, req, res) => {
      console.error(`[RAG Proxy] ${err.message}`);
      res.status(502).json({ error: 'RAG API unavailable', detail: err.message });
    },
  },
});

// Mount RAG proxy routes
app.use('/api/rag', ragProxy);
app.use('/rag', ragProxy);  // alias

// ─── REST API ─────────────────────────────────────────────

// Health
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'bos-live-stream',
    version: '0.1.0',
    uptime: Math.floor(process.uptime()),
    stats,
    platforms: platformConnections,
    processes: Object.fromEntries(
      Object.entries(processes).map(([k, v]) => [k, v !== null ? 'running' : 'stopped'])
    ),
    obs_connections: obsConnections.size,
    timestamp: new Date().toISOString(),
  });
});

// Platform status
app.get('/platforms', (req, res) => {
  res.json({ platforms: platformConnections });
});

// ─── OBS Broadcast API ───────────────────────────────────

// Receive WebSocket events for OBS overlay
// (compatible with both listener.py and simulator)
app.post('/obs/broadcast', (req, res) => {
  const data = req.body;
  if (!data || !data.type) {
    return res.status(400).json({ error: 'Missing message type' });
  }

  // Track stats
  if (data.type === 'comment') stats.comments_total++;
  else if (data.type === 'gift') stats.gifts_total++;
  else if (data.type === 'like') stats.likes_total++;
  else if (data.type === 'join') stats.join_total++;

  // Also broadcast to original port 8190 listener
  broadcastToOBS(data);

  res.json({ ok: true, broadcasted: obsConnections.size });
});

// ─── RAG Shortcuts ─────────────────────────────────────

// Proxy POST /ask to RAG
app.post('/ask', express.json(), async (req, res) => {
  try {
    const fetch = (await import('node-fetch')).default;
    const resp = await fetch(`${RAG_API_URL}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      signal: AbortSignal.timeout(30000),
    });
    const data = await resp.json();
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'RAG proxy error', detail: err.message });
  }
});

// Proxy POST /v1/{tenant}/ask to RAG
app.post('/ask/:tenant', express.json(), async (req, res) => {
  try {
    const fetch = (await import('node-fetch')).default;
    const resp = await fetch(`${RAG_API_URL}/v1/${req.params.tenant}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      signal: AbortSignal.timeout(30000),
    });
    const data = await resp.json();
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'RAG proxy error', detail: err.message });
  }
});

// ─── Simulator Control ─────────────────────────────────

app.post('/simulator/start', async (req, res) => {
  if (processes.simulator) {
    return res.json({ status: 'already_running', pid: processes.simulator });
  }

  const interval = req.body?.interval || 6;
  const mode = req.body?.mode || 'auto';

  const child = spawn('python3', [
    path.join(LIVE_DIR, 'tools', 'live_simulator.py'),
    '--mode', mode,
    '--interval', String(interval),
    '--obs-ws', `ws://localhost:${OBS_WS_PORT}`,
  ], {
    cwd: LIVE_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, RAG_API_URL },
  });

  processes.simulator = child.pid;

  child.stdout.on('data', (d) => process.stdout.write(`[Simulator] ${d}`));
  child.stderr.on('data', (d) => process.stderr.write(`[Simulator ERR] ${d}`));
  child.on('exit', (code) => {
    console.log(`[Simulator] exited (code ${code})`);
    processes.simulator = null;
  });

  res.json({ status: 'started', pid: child.pid, mode, interval });
});

app.post('/simulator/stop', (req, res) => {
  if (!processes.simulator) {
    return res.json({ status: 'not_running' });
  }
  try {
    process.kill(processes.simulator);
    processes.simulator = null;
    res.json({ status: 'stopped' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/simulator/status', (req, res) => {
  const running = processes.simulator !== null;
  try {
    if (running) process.kill(processes.simulator, 0); // check alive
  } catch {
    running = false;
    processes.simulator = null;
  }
  res.json({ running, pid: processes.simulator });
});

// ─── Overlay HTTP Server (manage) ──────────────────────

// Static file serve for OBS overlay
app.use('/overlay', express.static(path.join(LIVE_DIR, 'obs-overlay')));

// Also proxy to the standalone overlay HTTP server if running
app.get('/overlay-info', (req, res) => {
  const overlayPath = path.join(LIVE_DIR, 'obs-overlay', 'index.html');
  res.json({
    html_path: overlayPath,
    http_url: `http://localhost:${OVERLAY_PORT}/obs-overlay/`,
    ws_url: `ws://localhost:${OBS_WS_PORT}`,
    exists: fs.existsSync(overlayPath),
  });
});

// ─── TikTok Listener Management (future) ─────────────────

app.post('/listener/start', (req, res) => {
  if (processes.listener) {
    return res.json({ status: 'already_running' });
  }
  const username = req.body?.username || process.env.TIKTOK_USERNAME;
  if (!username) {
    return res.status(400).json({ error: 'TIKTOK_USERNAME required' });
  }

  const child = spawn('python3', [
    path.join(LIVE_DIR, 'tiktok-chat', 'listener.py'),
  ], {
    cwd: LIVE_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      TIKTOK_USERNAME: username,
      RAG_API_URL,
      AUTO_REPLY_ENABLED: req.body?.auto_reply ? 'true' : 'false',
      OBS_WS_PORT: String(OBS_WS_PORT),
    },
  });

  processes.listener = child.pid;
  platformConnections.tiktok = {
    status: 'connecting',
    username,
    started_at: new Date().toISOString(),
  };

  child.stdout.on('data', (d) => process.stdout.write(`[TikTok] ${d}`));
  child.stderr.on('data', (d) => process.stderr.write(`[TikTok ERR] ${d}`));
  child.on('exit', (code) => {
    console.log(`[TikTok] exited (code ${code})`);
    processes.listener = null;
    platformConnections.tiktok.status = 'disconnected';
  });

  res.json({ status: 'connecting', username, pid: child.pid });
});

app.post('/listener/stop', (req, res) => {
  if (!processes.listener) {
    return res.json({ status: 'not_running' });
  }
  try {
    process.kill(processes.listener);
    processes.listener = null;
    platformConnections.tiktok.status = 'disconnected';
    res.json({ status: 'stopped' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── RAG Health Check ────────────────────────────────────

app.get('/rag-health', async (req, res) => {
  try {
    const fetch = (await import('node-fetch')).default;
    const resp = await fetch(`${RAG_API_URL}/health`, { signal: AbortSignal.timeout(5000) });
    const data = await resp.json();
    res.json({ rag: 'connected', ...data });
  } catch (err) {
    res.status(502).json({ rag: 'unavailable', error: err.message });
  }
});

// ─── Error handling ──────────────────────────────────────

app.use((err, req, res, _next) => {
  console.error(`[${req.id}] ${err.message}`);
  res.status(500).json({ error: 'Internal error', request_id: req.id });
});

// ─── Start ────────────────────────────────────────────────

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔══════════════════════════════════════════╗
║     bos-live-stream v0.1.0               ║
║     AI Live Streaming Module             ║
╠══════════════════════════════════════════╣
║  API:    http://0.0.0.0:${PORT}              ║
║  OBS WS: ws://0.0.0.0:${OBS_WS_PORT}        ║
║  RAG:    ${RAG_API_URL}             ║
║                                          ║
║  📺 Overlay: /overlay                    ║
║  🤖 Simulator: POST /simulator/start    ║
║  📡 Health:  GET /health                ║
╚══════════════════════════════════════════╝
  `);
});
