# 🎙️ OpenClaw Voice Integration — Plan v1

> Owner: Pete | Part of Voice Layer Platform | 2026-06-06
> ให้ OpenClaw agent **พูดได้ + ฟังได้ + โต้ตอบด้วยเสียง**

---

## 1. Vision

OpenClaw ไม่ใช่แค่ agent ในแชท — มันคือ **Voice Assistant** ที่ฟังและพูดได้เหมือน Jarvis

```
 [คุณพูด] ──→ [Mic] ──→ [STT] ──→ [OpenClaw Agent] ──→ [TTS] ──→ [Speaker]
                                                                       ↑
                                                              "ได้เลยครับ Pete"
```

---

## 2. OpenClaw Capabilities ที่มีอยู่แล้ว

| Skill | ใช้ทำอะไร | สถานะ |
|-------|-----------|--------|
| **`sag`** (ElevenLabs TTS) | พูดเสียง natural ผ่าน ElevenLabs | ✅ มีอยู่ |
| **`openai-whisper-api`** | STT ผ่าน OpenAI Whisper / gpt-4o-transcribe | ✅ มีอยู่ |
| **`sherpa-onnx-tts`** | TTS offline ฟรี (local) | ⚡ ต้องติดตั้ง |
| **`voice-call`** | โทรออกผ่าน Twilio/Telnyx | ✅ มี skill |
| **`tts` tool** | OpenClaw TTS tool สำหรับพูดใน session | ✅ มี tool |
| **Heartbeat system** | ตรวจสอบ / ทำงานเบื้องหลัง | ✅ มีอยู่ |

---

## 3. โมเดลการใช้งาน OpenClaw Voice

### โหมดที่ 1: Voice Response (OpenClaw พูดตอบ)
> OpenClaw ตอบกลับคุณด้วยเสียง แทนที่จะพิมพ์อย่างเดียว

**Flow:** คุณพิมพ์ข้อความ → OpenClaw คิด → ส่งให้ TTS → เล่นเสียง

**ใช้:** `sag` (ElevenLabs) หรือ `tts` tool

**ต้นทุน:** ElevenLabs ~$5/เดือนสำหรับ 100k chars (หรือใช้ sherpa-onnx $0 ถ้า local)

### โหมดที่ 2: Voice Input (คุณพูดให้ OpenClaw ฟัง)
> คุณพูด → ระบบถอดเป็น text → ส่งเข้า OpenClaw

**Flow:** Browser Mic → Web Speech API → text → ส่ง message ไปหา OpenClaw agent

**ใช้:** Web Speech API ($0) + สร้างหน้า web ที่จับเสียงแล้วส่งเข้า OpenClaw API

### โหมดที่ 3: Full Duplex (คุยกับ OpenClaw แบบ voice-to-voice)
> คุณพูด → STT → LLM → TTS → พูดตอบ — เหมือนคุยกับคน

**Flow:** ครบวงจรทั้งฟัง+คิด+พูด

---

## 4. Architecture — OpenClaw Voice Module

```
 ┌─────────────────────────────────────────────────┐
 │           🌐 Web Interface (Voice Gateway)        │
 │                                                    │
 │  [🎤 Push-to-Talk] ──→ Web Speech API ──→ text   │
 │                                                    │
 │  [🔊 Speaker] ←── TTS Router ←── response text    │
 └────────────────────┬──────────────────────────────┘
                      │ text message
                      ▼
 ┌─────────────────────────────────────────────────┐
 │           🧠 OpenClaw Agent                      │
 │                                                    │
 │  [Receive Text] → [Process/Think] → [Response]    │
 │                                                    │
 │  Skills ที่เกี่ยวข้อง:                              │
 │  • Intent Router (จาก Voice Layer Platform)        │
 │  • System Adapters (POS, CRM, Booking, etc)        │
 │  • Memory & Context                                │
 └────────────────────┬──────────────────────────────┘
                      │ response text
                      ▼
 ┌─────────────────────────────────────────────────┐
 │           🔊 TTS Output Layer                    │
 │                                                    │
 │  TTS Router:                                       │
 │  ├── Browser SpeechSynthesis ($0) — default       │
 │  ├── Edge TTS ($0) — ถ้าต้องการ quality ดีขึ้น    │
 │  ├── sag / ElevenLabs (~$5/mo) — premium         │
 │  └── sherpa-onnx ($0) — offline, ต้องติดตั้ง     │
 └─────────────────────────────────────────────────┘
```

---

## 5. Implementation Options

### Option A: Web Voice Gateway (แนะนำ)
> สร้างหน้าเว็บเล็กๆ ที่เป็น Voice Interface สำหรับ OpenClaw โดยเฉพาะ

**Components:**
- Static HTML+JS (Cloudflare Pages หรือ Vercel — $0)
- Web Speech API (STT + TTS — $0)
- ส่ง text → OpenClaw API endpoint
- รับ response → TTS → เล่น

**Flow:**
```
Browser (Push-to-Talk) → STT → text → POST /openclaw/message
                                        → OpenClaw process
                                        → response text → TTS → speaker
```

### Option B: OpenClaw Voice Plugin (Deep Integration)
> เขียน plugin ให้ OpenClaw มี voice capability โดยตรง

**Components:**
- OpenClaw plugin (ใช้ `voice-call` plugin framework)
- เสียบ STT module (Web Speech API / Whisper)
- เสียบ TTS module (sag / Edge TTS / sherpa-onnx)
- Session management + Wake word

### Option C: Hybrid (แนะนำที่สุด)
> Option A + B — มีหน้า web เป็น voice gateway + plugin สำหรับ session management

```
Voice Gateway Web ←→ OpenClaw Agent ←→ Voice Layer Platform
                                        (POS, CRM, Booking, ฯลฯ)
```

---

## 6. Almost Free Stack สำหรับ OpenClaw Voice

| Component | Option | Cost | Note |
|-----------|--------|------|------|
| **Voice Gateway Hosting** | Cloudflare Pages | $0 | Static site, 100k req/day |
| **STT (Input)** | Web Speech API | $0 | Client-side, Thai ok |
| **TTS (Output)** | Browser SpeechSynthesis | $0 | Default |
| | Edge TTS | $0 | Thai ดีกว่า, ต้อง proxy |
| | **sag (ElevenLabs)** | ~$5/mo | Premium, voice quality สูง |
| **LLM (OpenClaw)** | DeepSeek V3 (OpenRouter) | ~$2-5/mo | จ่ายอยู่แล้ว |
| **Wake Word** | Web Speech API continuous | $0 | ใช้ SpeechRecognition |
| **Total** | | **$2-10/เดือน** | |

---

## 7. Implementation Steps

### Step 1: Voice Gateway Web (Week 1)
- [ ] สร้างหน้าเว็บ Push-to-Talk ด้วย Web Speech API
- [ ] จับเสียง → STT → แสดง text preview
- [ ] ส่ง text ไปหา OpenClaw session
- [ ] รับ response → TTS → เล่นผ่าน Speaker
- [ ] Host ที่ Cloudflare Pages

### Step 2: Voice Response (Week 1-2)
- [ ] Config `sag` (ElevenLabs) ใน OpenClaw
- [ ] ให้ OpenClaw ตอบกลับเป็นเสียงได้
- [ ] ทดสอบ voice response quality

### Step 3: Voice Input via API (Week 2)
- [ ] ตั้งค่า Voice Gateway ส่ง text เข้า OpenClaw
- [ ] Mechanism: webhook หรือ OpenClaw API
- [ ] ทดสอบ full cycle: พูด → ฟัง → คิด → ตอบ → พูด

### Step 4: Wake Word + Continuous Mode (Week 3)
- [ ] Wake word detection ("OpenClaw", "Hey Pete")
- [ ] Continuous listening mode
- [ ] Multi-turn conversation capability

### Step 5: Production Hardening (Week 4)
- [ ] Error handling / fallback
- [ ] Latency optimization
- [ ] Multi-device support (browser + mobile)
- [ ] Performance tuning

---

## 8. Tools ที่มีอยู่แล้ว + การติดตั้ง

### ✅ มีพร้อมใช้

| Tool | Path / Skill | ใช้ทำอะไร |
|------|-------------|-----------|
| **sag** | ElevenLabs TTS | Voice output premium |
| **tts** tool | OpenClaw built-in | Voice output |
| **openai-whisper-api** | `~/.openclaw/skills/openai-whisper-api` | STT premium |
| **voice-call** | OpenClaw plugin | โทรออก |

### ⚡ ต้องติดตั้ง/ตั้งค่า

| Tool | วิธีติดตั้ง | Cost |
|------|-----------|------|
| **Edge TTS** | Edge TTS Python lib / API wrapper | $0 |
| **sherpa-onnx** | `openclaw skill install sherpa-onnx-tts` | $0 (offline) |
| **Web Gateway** | สร้างเอง HTML+JS → Cloudflare Pages | $0 |

---

## 9. Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-06-06 | **Hybrid (Option C)** — Web Gateway + Voice Plugin | ยืดหยุ่นที่สุด แยกส่วนชัดเจน |
| 2026-06-06 | **Web Speech API** เป็น STT หลัก | $0, เร็วกว่า Whisper API |
| 2026-06-06 | **sag/ElevenLabs** เป็น premium TTS | ถ้าต้องการ quality สูง |
| 2026-06-06 | **Browser SpeechSynthesis** เป็น default TTS $0 | พอใช้ได้ ไม่ต้องเสียตังค์ |

---

## 10. Integration Points with Voice Layer Platform

```
                    ┌──────────────────────┐
                    │  Voice Layer Platform  │
                    │  (POS, CRM, Booking,   │
                    │   ERP, Dashboard)      │
                    └──────────┬───────────┘
                               │ intent routing
                               ▼
                    ┌──────────────────────┐
                    │   OpenClaw Voice     │
                    │   (Agent + Gateway)  │
                    └──────────────────────┘
```

- OpenClaw Voice = **Agent Layer** + **Voice I/O**
- Voice Layer Platform = **System Adapters** + **Intent Router**
- รวมกัน = คุณพูดอะไร → OpenClaw คิด → ส่งไปยังระบบที่เกี่ยวข้อง → ตอบกลับด้วยเสียง

---

> 📌 **Next:** Start implementation — สร้าง Voice Gateway Web + ทดสอบ Full Cycle
