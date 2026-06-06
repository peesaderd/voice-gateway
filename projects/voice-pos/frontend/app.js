// Voice Gateway — app.js (Wake Word + Push-to-Talk)
// Web Speech API (STT) + SpeechSynthesis (TTS) + Backend Proxy

const BACKEND_URL = '' // empty = same origin
const SESSION_ID = 'voice-pos-session'

// --- Wake Word Config ---
const WAKE_WORDS = [
  'openclaw', 'โอเพ่นคลอว์', 'โอเพนคลอว์', 'โอเพนคลอ',
  'open claw', 'opencall', 'open call',
  'hey openclaw', 'เฮย์ โอเพ่นคลอว์'
]

// --- DOM ---
const pttBtn = document.getElementById('pttBtn')
const toggleBtn = document.getElementById('wakeToggle')
const statusEl = document.getElementById('status')
const transcriptEl = document.getElementById('transcript')
const responseEl = document.getElementById('response')
const errorEl = document.getElementById('errorMsg')
const wakeIndicator = document.getElementById('wakeIndicator')

// --- Speech Recognition ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
let recognition = null
let isWakeMode = false
let isListening = false
let isProcessing = false
let wakeRestartTimer = null

function setStatus(text, type = '') {
  statusEl.textContent = text
  statusEl.className = 'status' + (type ? ' ' + type : '')
}

function setError(msg) {
  if (msg) {
    errorEl.textContent = msg
    errorEl.classList.add('show')
  } else {
    errorEl.classList.remove('show')
  }
}

function showTranscript(text) {
  transcriptEl.textContent = text
  transcriptEl.className = 'box-content'
}

function showResponse(text) {
  responseEl.textContent = text
  responseEl.className = 'box-content'
}

function showPlaceholder() {
  transcriptEl.textContent = 'กดปุ่มเพื่อพูด หรือเปิด Wake Mode'
  transcriptEl.className = 'box-content placeholder'
  responseEl.textContent = 'รอ...'
  responseEl.className = 'box-content placeholder'
}

// --- TTS (Browser SpeechSynthesis) ---
let isSpeaking = false

function speak(text) {
  if (!text || !window.speechSynthesis) return
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'th-TH'
  utterance.rate = 1.0
  utterance.pitch = 1.0
  utterance.volume = 1.0

  const voices = window.speechSynthesis.getVoices()
  const thaiVoice = voices.find(v => v.lang.startsWith('th'))
  if (thaiVoice) utterance.voice = thaiVoice

  // ปิดฟังขณะพูดตอบ — ไม่ให้ได้ยินเสียงตัวเอง
  utterance.onstart = () => {
    isSpeaking = true
    stopRecognition()
  }
  utterance.onend = () => {
    isSpeaking = false
    // ถ้า wake mode เปิด → restart listening
    if (isWakeMode) {
      scheduleWakeRestart(200)
    }
  }

  window.speechSynthesis.speak(utterance)
}

if (window.speechSynthesis) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices()
  }
}

// --- Backend Call ---
async function sendToBackend(text) {
  setStatus('กำลังคิด...', 'active')
  pttBtn.disabled = true

  try {
    const baseUrl = BACKEND_URL || window.location.origin
    const res = await fetch(baseUrl + '/api/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        sessionId: SESSION_ID
      })
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`Server error ${res.status}: ${errText || res.statusText}`)
    }

    const data = await res.json()
    const reply = data.reply || data.response || data.message || ''

    showResponse(reply)
    speak(reply)
    setStatus(isWakeMode ? '🎧 รอฟังคำว่า OpenClaw...' : 'พร้อม', '')
  } catch (err) {
    setStatus('เกิดข้อผิดพลาด', 'error')
    setError(err.message)
  } finally {
    pttBtn.disabled = false
  }
}

// --- Wake Word Detection ---
function checkWakeWord(text) {
  const lower = text.toLowerCase().replace(/[^\u0E00-\u0E7Fa-zA-Z\s]/g, '').trim()
  return WAKE_WORDS.some(word => lower.includes(word))
}

function stripWakeWord(text) {
  // ตัด wake word ออกจากข้อความ
  const wakePattern = new RegExp(WAKE_WORDS.join('|').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
  let cleaned = text.replace(wakePattern, '').trim()
  // ตัดคำเชื่อม เช่น "ครับ" "ค่ะ" "นะ" ที่ขึ้นต้น
  cleaned = cleaned.replace(/^(ครับ|ค่ะ|นะ|คะ|ฮะ|ขอ|ช่วย)\s+/i, '').trim()
  return cleaned || text // ถ้าตัดแล้วว่าง ให้ส่ง text เดิม
}

// --- Speech Recognition Loop (Continuous Wake Mode) ---
function startWakeMode() {
  if (isWakeMode) return
  isWakeMode = true
  isProcessing = false
  updateWakeUI()
  setStatus('🎧 กำลังฟัง — พูด "OpenClaw" เพื่อเรียก', 'active')
  showPlaceholder()
  startWakeRecognition()
}

function stopWakeMode() {
  isWakeMode = false
  if (wakeRestartTimer) {
    clearTimeout(wakeRestartTimer)
    wakeRestartTimer = null
  }
  if (recognition) {
    try { recognition.stop() } catch (e) {}
    recognition = null
  }
  isListening = false
  updateWakeUI()
  setStatus('กดปุ่มเพื่อพูด', '')
}

function toggleWakeMode() {
  if (isWakeMode) {
    stopWakeMode()
  } else {
    startWakeMode()
  }
}

function updateWakeUI() {
  toggleBtn.textContent = isWakeMode ? '⏹ ปิด Wake' : '🎧 Wake'
  toggleBtn.classList.toggle('active', isWakeMode)
  if (wakeIndicator) {
    wakeIndicator.style.display = isWakeMode ? 'block' : 'none'
  }
}

function startWakeRecognition() {
  if (!isWakeMode || isListening || isProcessing) return

  if (!SpeechRecognition) {
    setStatus('⚠️ Browser นี้ไม่รองรับ', 'error')
    return
  }

  stopRecognition()

  recognition = new SpeechRecognition()
  recognition.lang = 'th-TH'
  recognition.continuous = false
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  recognition.onstart = () => {
    isListening = true
    setStatus('🎧 กำลังฟัง...', 'active')
  }

  recognition.onerror = (event) => {
    isListening = false
    if (!isWakeMode) return

    if (event.error === 'no-speech' || event.error === 'aborted') {
      // ปกติ — restart
      scheduleWakeRestart()
    } else if (event.error === 'not-allowed') {
      setStatus('⚠️ ไม่อนุญาตไมโครโฟน', 'error')
      isWakeMode = false
      updateWakeUI()
    } else {
      setStatus('⚠️ ' + event.error, 'error')
      scheduleWakeRestart(1000)
    }
  }

  recognition.onend = () => {
    isListening = false
    if (isWakeMode && !isProcessing) {
      scheduleWakeRestart()
    }
  }

  let lastWakeTime = 0

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim()
    console.log('[Wake] heard:', transcript)

    if (checkWakeWord(transcript)) {
      // Debounce: ไม่ให้ตอบสนองถ้าเพิ่งเจอ wake word เมื่อไม่เกิน 3 วิ
      const now = Date.now()
      if (now - lastWakeTime < 3000 && !isProcessing) {
        console.log('[Wake] debounced — too soon')
        return
      }
      lastWakeTime = now
      const command = stripWakeWord(transcript)
      isProcessing = true
      setStatus(`🔥 "OpenClaw"  detected!`, 'active')

      if (wakeIndicator) {
        wakeIndicator.classList.add('triggered')
        setTimeout(() => wakeIndicator.classList.remove('triggered'), 2000)
      }

      showTranscript(command || transcript)

      if (command && command.length > 0) {
        // มีคำสั่งต่อจาก wake word → ส่งไป backend
        sendToBackend(command)
      } else {
        // แค่พูด "OpenClaw" → รอฟังคำสั่ง
        setStatus('🎤 พูดคำสั่งของคุณ...', 'active')
        // ฟังรอบเดียวแบบ push-to-talk mode
        isWakeMode = false
        // รอให้พูดคำสั่ง
        setTimeout(() => {
          if (isWakeMode) return // ถ้าระหว่างนั้นเปิด wake ใหม่
          // กลับไปฟัง wake word
          isWakeMode = true
          updateWakeUI()
          setStatus('🎧 กำลังฟัง — พูด "OpenClaw" เพื่อเรียก', 'active')
          scheduleWakeRestart(100)
        }, 5000) // รอ 5 วิ เผื่อพูดคำสั่งต่อ
        return
      }
    } else {
      // ไม่ใช่ wake word — ignore
      setStatus('🎧 (ไม่ใช่ OpenClaw)', 'active')
    }

    isProcessing = false
    isListening = false
    if (isWakeMode) {
      scheduleWakeRestart(50)
    }
  }

  try {
    recognition.start()
  } catch (err) {
    console.error('recognition.start:', err)
    isListening = false
    scheduleWakeRestart(1000)
  }
}

function scheduleWakeRestart(delay = 50) {
  if (!isWakeMode) return
  if (wakeRestartTimer) clearTimeout(wakeRestartTimer)
  wakeRestartTimer = setTimeout(() => {
    wakeRestartTimer = null
    startWakeRecognition()
  }, delay)
}

function stopRecognition() {
  if (wakeRestartTimer) {
    clearTimeout(wakeRestartTimer)
    wakeRestartTimer = null
  }
  if (recognition) {
    try { recognition.abort() } catch (e) {}
    recognition = null
  }
  isListening = false
}

// --- Push-to-Talk (Manual) ---
function startPushToTalk() {
  if (isListening || isProcessing) return

  if (isWakeMode) {
    // ปิด wake mode ชั่วคราว
    isWakeMode = false
    stopRecognition()
  }

  if (!SpeechRecognition) {
    setStatus('⚠️ Browser นี้ไม่รองรับ', 'error')
    return
  }

  stopRecognition()

  recognition = new SpeechRecognition()
  recognition.lang = 'th-TH'
  recognition.continuous = false
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  recognition.onstart = () => {
    isListening = true
    setStatus('🎤 พูดได้เลย...', 'active')
    setError('')
  }

  recognition.onerror = (event) => {
    isListening = false
    if (event.error === 'aborted') {
      setStatus(isWakeMode ? '🎧...' : 'ยกเลิก', '')
    } else if (event.error === 'no-speech') {
      setStatus('ไม่ได้ยินเสียง', '')
    } else if (event.error === 'not-allowed') {
      setStatus('⚠️ ไม่อนุญาตไมโครโฟน', 'error')
    } else {
      setStatus('เกิดข้อผิดพลาด', 'error')
    }
  }

  recognition.onend = () => {
    isListening = false
    if (!isProcessing && !isWakeMode) {
      setStatus('กดปุ่มเพื่อพูด', '')
    }
  }

  recognition.onresult = (event) => {
    isProcessing = true
    const transcript = event.results[0][0].transcript
    showTranscript(transcript)
    sendToBackend(transcript)
  }

  try {
    recognition.start()
  } catch (err) {
    console.error('start error:', err)
  }
}

function stopPushToTalk() {
  if (recognition && isListening) {
    recognition.stop()
  }
}

// --- Init ---
setStatus('กดปุ่มเพื่อพูด หรือเปิด Wake Mode', '')
showPlaceholder()
updateWakeUI()
