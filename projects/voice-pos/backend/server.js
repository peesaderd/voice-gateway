const express = require('express')
const https = require('https')
const fs = require('fs')
const path = require('path')
const cors = require('cors')
const { execSync } = require('child_process')

const app = express()
const HTTP_PORT = 8888
const HTTPS_PORT = 8444
const GATEWAY_TOKEN = "66aadaaf1f1d34832550c0333df81178aec4dfd8f36c140e"
const MODEL = 'deepseek/deepseek-chat'
const SESSION_ID = 'voice-pos-session'
const TMP_DIR = '/tmp/voice-gateway'

const SSL_KEY = '/etc/letsencrypt/live/openhands.m2igen.com/privkey.pem'
const SSL_CERT = '/etc/letsencrypt/live/openhands.m2igen.com/fullchain.pem'

if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true })

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'frontend')))

app.get('/health', function(req, res) {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.post('/api/voice', async function(req, res) {
  var msg = req.body.message
  if (!msg || !msg.trim()) {
    return res.status(400).json({ error: 'message is required' })
  }

  var trimmed = msg.trim()
  var sessionKey = req.body.sessionId || SESSION_ID
  var reqId = Date.now().toString(36) + Math.random().toString(36).slice(2,6)
  var outputFile = TMP_DIR + '/out-' + reqId + '.txt'

  console.log('[Voice:' + reqId + '] RECV: ' + trimmed)

  try {
    var atTime = new Date(Date.now() + 2000).toISOString()
    var jobName = 'vx-' + reqId

    var promptText = '[Voice] User: ' + trimmed
      + ' | Look in /home/openhands/.openclaw/workspace/projects/ and /home/openhands/.openclaw/workspace/*.md for context.'
      + ' Reply in Thai (2-3 sentences). Write response to file: ' + outputFile

    var cli = '/home/openhands/.npm-global/bin/openclaw'
    var cmd = cli + ' cron create'
      + ' --name ' + jobName
      + ' --at ' + atTime
      + ' --message ' + sq(promptText)
      + ' --session session:' + sessionKey
      + ' --model ' + MODEL
      + ' --light-context'
      + ' --no-deliver'
      + ' --delete-after-run'
      + ' --timeout-seconds 60'
      + ' --tools read,exec,write'
      + ' --json'
      + ' --token ' + GATEWAY_TOKEN

    console.log('[Voice:' + reqId + '] CRON: ' + cmd.substring(0, 250))

    execSync(cmd, { encoding: 'utf-8', timeout: 10000, maxBuffer: 1024 * 1024 })
    console.log('[Voice:' + reqId + '] POLL...')

    var reply = ''
    var maxWait = 35000
    var pollMs = 2000
    var start = Date.now()

    while (Date.now() - start < maxWait) {
      try {
        if (fs.existsSync(outputFile)) {
          reply = fs.readFileSync(outputFile, 'utf-8').trim()
          console.log('[Voice:' + reqId + '] DONE ' + (Date.now() - start) + 'ms: ' + reply.substring(0, 80))
          try { fs.unlinkSync(outputFile) } catch(e) {}
          break
        }
      } catch(e) {}
      await sleep(pollMs)
    }

    if (!reply) {
      reply = '[No response - timeout]'
      console.log('[Voice:' + reqId + '] TIMEOUT')
    }

    res.json({ status: 'ok', message: trimmed, reply: reply })

  } catch(err) {
    console.error('[Voice:' + reqId + '] ERR:', err.message)
    res.status(500).json({ error: err.message })
  }
})

function sq(s) {
  return "'" + s.replace(/'/g, "'\\\\''") + "'"
}

function sleep(ms) {
  return new Promise(function(r) { setTimeout(r, ms) })
}

// HTTP
app.listen(HTTP_PORT, '0.0.0.0', function() {
  console.log('HTTP on :' + HTTP_PORT)
})

// HTTPS (for mic access in browser)
if (fs.existsSync(SSL_KEY) && fs.existsSync(SSL_CERT)) {
  var sslOpts = {
    key: fs.readFileSync(SSL_KEY, 'utf-8'),
    cert: fs.readFileSync(SSL_CERT, 'utf-8')
  }
  https.createServer(sslOpts, app).listen(HTTPS_PORT, '0.0.0.0', function() {
    console.log('HTTPS on :' + HTTPS_PORT + ' (Web Speech API ready)')
  })
} else {
  console.log('SSL cert not found - HTTPS disabled')
}