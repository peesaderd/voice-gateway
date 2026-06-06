# 🎙️ Voice Layer System — Kanban Board (v2)

> อัปเดต: 2026-06-06 | Owner: Pete
> Voice Layer สำหรับทุก system — POS, CRM, Dashboard, ERP, Booking, อะไรก็ตาม

---

## 📋 To Do

### 🏛️ 1. Architecture Design (Voice Layer Platform)
**เป้าหมาย:** Voice Layer ที่ reuse ได้กับทุกระบบ ไม่ผูกกับ POS

- [x] **Blueprint v1** สร้างแล้ว → `blueprint-voice-layer.md`
- [ ] **Core Data Flow** เขียน: Mic → STT → Orchestrator (Intent Router) → System Action → TTS → Speaker
- [ ] **Intent Router Layer** — กำหนด intent pattern แต่ละระบบ (POS order, CRM lookup, Booking, Q&A)
- [ ] **Session Manager** — จัดการ context, history, ephemeral session per conversation turn
- [ ] **Plugin Architecture** — แต่ละ system register intent handlers เข้า Voice Layer (ไม่ต้องแก้ Voice Layer ทุกครั้ง)
- [ ] **State Machine** — conversation state: idle → listening → processing → speaking → idle

### 🎤 2. STT (Speech-to-Text) Selection
**เป้าหมาย:** เกือบฟรี + latency ต่ำ + ภาษาไทยแม่น

- [ ] **คัดเลือก Stack** — Web Speech API vs Whisper local vs Whisper API (OpenRouter/Deepgram)
- [ ] **ทดสอบภาษาไทย** — ความแม่นยำ คำศัพท์ร้านอาหาร ตัวเลข ราคา
- [ ] **Finalize** — chose STT provider + fallback
- [ ] **End-to-End latency test** — กดพูด → ได้ text กี่ ms

### 🔊 3. TTS (Text-to-Speech) Selection
**เป้าหมาย:** เสียงฟังรู้เรื่อง ค่าใช้จ่ายน้อย

- [ ] **คัดเลือก Stack** — Browser SpeechSynthesis vs Kokoro local vs OpenAI TTS vs ElevenLabs vs Venice.ai
- [ ] **Skor / Naturalness test** — ภาษาไทย ฟังแล้วไม่ robotic
- [ ] **Finalize** — chose TTS provider + streaming option

### 🧠 4. LLM Orchestrator
**เป้าหมาย:** ตัวแปลความหมาย + routing intent

- [ ] **System Prompt Design** — สอน LLM ให้รู้จัก intent แต่ละระบบ (POS, CRM, Booking, Q&A)
- [ ] **Intent Schema** — JSON format output: `{ "intent": "pos.order", "entities": {...}, "target_system": "pos-api" }`
- [ ] **Context Management** — conversation memory, ephemeral, auto-summary
- [ ] **Fallback Model** — ถ้า LLM หลักล่ม ใช้รุ่นเล็กกว่า (cheap backup)

### 🔌 5. System Integration Layer
**เป้าหมาย:** แต่ละระบบ expose endpoints ให้ Voice Layer เรียก

- [ ] **POS API** — query menu, create order, check status
- [ ] **CRM API** — lookup customer by voice/face, get history, save note
- [ ] **Booking API** — check availability, create booking
- [ ] **ERP / Payment API** — check invoice status, process payment
- [ ] **Business OS Module** — ระบบที่มีอยู่ทั้งหมดรวมกัน

### 🔒 6. Session & Security
- [ ] **Ephemeral Session** — auto-clear history ทุก X turns
- [ ] **Rate Limiting** — ป้องกัน abuse
- [ ] **Multi-turn Context** — สะสม context ตลอด conversation แล้ว auto-summarize
- [ ] **Voice Auth (optional)** — speaker identification

### ⚡ 7. Fallback System 🔴 Critical
- [ ] **Mute / Text fallback** — ถ้า mic เงียบ / noise — แสดง text prompt
- [ ] **Offline Mode** — ถ้า internet หลุด — fallback flow
- [ ] **Error Recovery** — LLM timeout, TTS fail, API down → graceful message
- [ ] **Queue** — request queue ถ้า backend  overload

### 🧪 8. PoC: Cross-System Voice Demo
- [ ] PoC 1: "สั่งข้าวผัดกุ้ง" → POS order
- [ ] PoC 2: "เช็คออเดอร์คุณสมชาย" → CRM lookup
- [ ] PoC 3: "จองโต๊ะ 4 ที่ พรุ่งนี้ 2 ทุ่ม" → Booking
- [ ] PoC 4: "เปิดบิลให้หน่อย" → ERP/Payment
- [ ] PoC 5: "ร้านเรามียอดขายวันนี้เท่าไหร่" → Dashboard/Report

### 🗣️ 9. OpenClaw Voice Integration
- [x] **Blueprint Voice Gateway** → `blueprint-voice-gateway.md`
- [x] **Frontend** → `frontend/index.html` + `frontend/app.js`
- [x] **Backend v3** → file-based IPC: cron job → OpenClaw เขียนตอบ → Backend poll
- [x] **Voice → OpenClaw → Response → TTS** — ครบวงจร ✅
- [x] **Wake Word + Continuous Mode**
- [x] **Debounce + TTS mute**
- [ ] ElevenLabs TTS upgrade (optional)
- [ ] Improve prompt context (ให้รู้ workspace ลึกขึ้น)

---

## 🔨 Doing

### 🏗️ System Architecture (Voice Layer Platform)
วาง Architecture แบบแยก Layer

### 🗣️ OpenClaw Voice Plan
วางแผน Voice Gateway Web + Integration

---

## ✅ Done

### 💬 Project Vision Clear
Voice Layer สำหรับทุกระบบ — "พูดอย่างเดียว ระบบจัดการให้"

### 📦 Kanban Board v1
Board เก่า — เฉพาะ POS

### 🏛️ Blueprint v1
`blueprint-voice-layer.md` — Architecture + Cost + PoC Plan

### 🗣️ OpenClaw Voice Plan v1
`openclaw-voice-plan.md` — Hybrid Web Gateway + Plugin

---

## 💸 Cost Target: Almost Free

| Component | ตัวเลือก Almost Free | Cost |
|-----------|---------------------|------|
| **STT** | Web Speech API (browser) — $0 | $0 |
| | Whisper via OpenRouter (~$0.006/min) | ~$0 |
| **LLM** | DeepSeek V3 via OpenRouter | ~$0.14/1M tokens |
| | Llama 3.3 70B via OpenRouter (free tier) | $0 จนถึง rate limit |
| **TTS** | Browser SpeechSynthesis | $0 |
| | Kokoro / OuteTTS (local if GPU) | $0 |
| | OpenAI TTS ($15/1M chars) | ~$0.0044/request |
| | ElevenLabs (free tier 10k chars/mo) | $0 จนถึง 10k |
| **Hosting** | Cloudflare Workers (100k req/day free) | $0 |
| | Vercel Hobby (100GB bandwidth free) | $0 |
| | n8n-server VPS (จ่ายอยู่แล้ว) | $0 เพิ่ม |
| **Total Target** | **จ่ายแค่ LLM API** | **<$5/เดือน** |
