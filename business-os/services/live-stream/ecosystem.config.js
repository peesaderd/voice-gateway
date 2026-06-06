module.exports = {
  apps: [{
    name: 'bos-live-stream',
    script: 'server.js',
    cwd: __dirname,
    env: {
      NODE_ENV: 'production',
      PORT: 8191,
      RAG_API_URL: 'http://localhost:8188',
      OBS_WS_PORT: 8190,
      OVERLAY_PORT: 8888,
      LIVE_STREAM_DIR: '/opt/tiktok-ai-bridge',
    },
    max_restarts: 5,
    min_uptime: '10s',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    error_file: '../../logs/live-stream-error.log',
    out_file: '../../logs/live-stream-out.log',
    merge_logs: true,
  }],
};
