module.exports = {
  apps: [{
    name: 'voice-gateway',
    script: 'server.js',
    cwd: __dirname,
    env: {
      NODE_ENV: 'production'
    },
    watch: false,
    max_memory_restart: '200M',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    merge_logs: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss'
  }]
}
