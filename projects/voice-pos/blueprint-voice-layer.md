# 🎙️ Voice Layer Platform — Architecture Blueprint v1

> Owner: Pete | Target Cost: < $5/เดือน | Updated: 2026-06-06
> Voice Layer สำหรับทุกระบบ (POS, CRM, Booking, ERP, Dashboard, OpenClaw)

---

## 1. Core Architecture

```
 ┌──────────────────────────────────────────────────────────────┐
 │                    🎤 Input Layer                             │
 │  [Browser Mic] ──→ [Web Speech API] ──→ [Whisper fallback]   │
 └─────────────────────┬────────────────────────────────────────┘
                       │ text
                       ▼
 ┌──────────────────────────────────────────────────────────────┐
 │              🧠 Orchestrator Layer (LLM)                      │
 │                                                                │
 │  Intent Router  ←  System Prompt  ←  Context Manager          │
 │       │                                                       │
 │  Output: { "intent": "pos.order", "entities": {..},           │
 │            "target": "pos-api", "response_th": "..." }         │
 └─────────────┬────────────────────────────────────────────────┘
               │ intent + entities
               ▼
 ┌──────────────────────────────────────────────────────────────┐
 │            🔌 Integration Layer (System Adapters)              │
 │                                                                │
 │  ┌────────┐  ┌────────┐  ┌──────────┐  ┌────────┐  ┌────────┐│
 │  │ POS    │  │ CRM    │  │ Booking  │  │ ERP    │  │ Report ││
 │  │ API    │  │ API    │  │ API      │  │ API    │  │ API    ││
 │  └────────┘  └────────┘  └──────────┘  └────────┘  └────────┘│
 │                                                                │
 │  แต่ละ system register intent handler → ไม่ต้องแก้ Voice Layer│
 └─────────────┬────────────────────────────────────────────────┘
               │ response
               ▼
 ┌──────────────────────────────────────────────────────────────┐
 │              🔊 Output Layer                                  │
 │                                                                │
 │  [LLM Response] ──→ [TTS Router] ──→ [Speaker / Browser]     │
 │       │                                                       │
 │       ├── Browser SpeechSynthesis (ฟรี, default)              │
 │       ├── GTTS / Edge TTS (ฟรี, ภาษาไทยดีขึ้น)                │
 │       ├── ElevenLabs (free 10k chars/mo, premium backup)     │
 │       └── Google Cloud TTS (free 1M chars/mo, best quality)  │
 └──────────────────────────────────────────────────────────────┘
```

---

## 2. Data Flow (Full Cycle)

```
1. User พูด → [Mic] → Web Speech API → text
2. text → LLM Orchestrator (DeepSeek V3)
3. LLM วิเคราะห์ → intent + entities + target system + response_th
4. Intent Router → เรียก System API ที่ match (POS/CRM/Booking/etc)
5. System API → response JSON
6. LLM สร้าง response ภาษาไทย
7. TTS Router เลือก provider → สังเคราะห์เสียง → เล่นผ่าน Speaker
8. Session Manager อัปเดต context history
```

---

## 3. Intent Schema (LLM Output Format)

```json
{
  "intent": "pos.order | pos.query | crm.lookup | crm.save | booking.create | booking.check | erp.bill | dashboard.report | general.qa",
  "confidence": 0.95,
  "entities": {
    "menu_item": "ข้าวผัดกุ้ง",
    "quantity": 2,
    "customer_name": "คุณสมชาย",
    "time": "19:00",
    "date": "พรุ่งนี้",
    "party_size": 4
  },
  "target_system": "pos-api",
  "response_th": "ได้เลยครับ ข้าวผัดกุ้ง 2 จาน รวม 240 บาท",
  "context_summary": "ลูกค้าสั่งอาหาร round 2, เคยสั่งข้าวผัดกุ้ง + ต้มยำกุ้งรอบที่แล้ว"
}
```

---

## 4. Component Detail & Cost

### 🎤 STT Layer

| Component | Cost | Pros | Cons | Decision |
|-----------|------|------|------|----------|
| **Web Speech API** | $0 | Zero latency, client-side, offline-ready | browser dependent, accuracy medium | **✅ Default** |
| **Whisper (OpenRouter)** | ~$0.006/min | แม่นยำสูง, multi-language | latency, ต้องมี internet | Fallback |
| **Deepgram (free tier)** | $0 (200 USD credits) | Real-time streaming, Thai support | ต้อง register | **✅ Backup** |

**Decision: Default = Web Speech API → Fallback = Whisper via OpenRouter**

### 🔊 TTS Layer

| Component | Cost | Thai Quality | Streaming | Decision |
|-----------|------|-------------|-----------|----------|
| **Browser SpeechSynthesis** | $0 | ⭐⭐ พอใช้ | ✅ Native | **✅ Default** |
| **GTTS** | $0 | ⭐⭐ flat | ❌ No | Fallback |
| **Edge TTS (Microsoft)** | $0 | ⭐⭐⭐⭐ ดีมาก | ⚠️ Partial | **✅ Recommended Free** |
| **Google Cloud TTS WaveNet** | $0 (free 1M chars/mo) | ⭐⭐⭐⭐⭐ Best | ✅ Yes | Premium Backup |
| **ElevenLabs** | $0 (10k chars/mo free) | ⭐⭐⭐⭐⭐ Best | ✅ Yes | Premium Backup |
| **Kokoro (local GPU)** | $0 | ⭐⭐⭐ กลางๆ | ✅ Yes | ถ้ามี GPU |

**Edge TTS** = ฟรี + ภาษาไทยธรรมชาติมาก + ใช้ API เดียวกับ Microsoft Edge browser

### 🧠 LLM Layer

| Model | Cost | Thai Quality | Decision |
|-------|------|-------------|----------|
| **DeepSeek V3** (OpenRouter) | ~$0.14/1M tokens | ⭐⭐⭐⭐⭐ | **✅ Main** |
| **Llama 3.3 70B** (OpenRouter free) | $0 (rate limited) | ⭐⭐⭐⭐ | Free Backup |
| **Gemini 2 Flash** (free tier) | $0 (60 req/min) | ⭐⭐⭐⭐⭐ | **✅ Free Main** |

💡 Gemini 2 Flash มี **free tier 60 requests/min** ภาษาไทยดีมาก — อาจใช้เป็น main ได้ฟรีจริง!

### ☁️ Hosting

| Platform | Cost | Note |
|----------|------|------|
| **n8n-server VPS** | จ่ายอยู่แล้ว | Backend + API Gateway |
| **Cloudflare Workers** | $0 (100k req/day) | Lightweight API proxy, TTS cache |
| **Vercel Hobby** | $0 (100GB bandwidth) | Frontend Dashboard |
| **n8n (local)** | $0 | Workflow automation |

---

## 5. Plugin Architecture (System Adapters)

```
voice-layer/
├── core/
│   ├── stt-router.js        # Web Speech API → fallback Whisper
│   ├── llm-orchestrator.js  # Intent routing via LLM
│   ├── tts-router.js        # Browser TTS → Edge TTS → Google TTS
│   ├── session-manager.js   # Ephemeral context, auto-summary
│   └── fallback-handler.js  # Error recovery, mute, queue
├── adapters/
│   ├── pos-api.js           # POS intent handler
│   ├── crm-api.js           # CRM intent handler
│   ├── booking-api.js       # Booking intent handler
│   ├── erp-api.js           # ERP/Payment intent handler
│   └── dashboard-api.js     # Dashboard/Report intent handler
├── config/
│   ├── intents.json         # Intent definitions per system
│   └── providers.json       # STT/TTS/LLM provider config
└── openclaw/
    └── voice-bridge.js      # OpenClaw Voice Interface (Part 2)
```

**การเพิ่มระบบใหม่:** แค่เพิ่ม `adapter/[system]-api.js` + register intent ใน `intents.json`
**ไม่ต้องแก้ Voice Layer core**

---

## 6. Session Management Strategy

| Feature | Approach |
|---------|----------|
| **Ephemeral Session** | Auto-clear ทุก 10 turns หรือ 5 นาที idle |
| **Short-term Memory** | เก็บแค่ 3-5 turns ล่าสุดใน prompt |
| **Auto-summary** | ทุก 5 turns → LLM สรุป context → เก็บ summary แทน raw history |
| **Multi-turn Context** | Summary-based → ไม่เสีย token เกิน |
| **Customer Memory** | CRM system เก็บ long-term (ชื่อ, ของชอบ, ออเดอร์ล่าสุด) |

---

## 7. Almost Free Matrix

```
                    Almost Free             Cheap Premium
                    ────────────           ─────────────
STT:               Web Speech API $0       Whisper $0.006/min
LLM:               Gemini 2 Flash $0        DeepSeek V3 ~$0.14/1M
                   DeepSeek V3 ~$0.14/1M    
TTS:               Edge TTS $0              Google Cloud TTS (free 1M)
                   Browser TTS $0           ElevenLabs (free 10k)
Hosting:           n8n-server VPS $0        -
                   Cloudflare Workers $0

🥇 Best Almost Free Stack:
  STT = Web Speech API ($0)
  LLM = DeepSeek V3 ($2-5/mo) + Gemini Flash (free backup)
  TTS = Edge TTS ($0) + Google Cloud TTS free tier (backup)
  Hosting = n8n-server VPS ($0 extra)
  ─────────────────────────────────────
  Total = $2-5/เดือน
```

---

## 8. 5 PoC Plan

| PoC | Flow | ระบบที่เกี่ยวข้อง |
|-----|------|-----------------|
| **1. "สั่งข้าวผัดกุ้ง"** | Voice → STT → LLM → POS API → TTS | POS |
| **2. "เช็คออเดอร์คุณสมชาย"** | Voice → STT → LLM → CRM API → TTS | CRM |
| **3. "จองโต๊ะ 4 ที่ พรุ่งนี้ 2 ทุ่ม"** | Voice → STT → LLM → Booking API → TTS | Booking |
| **4. "เปิดบิลให้หน่อย"** | Voice → STT → LLM → ERP API → TTS | ERP/Payment |
| **5. "ยอดขายวันนี้เท่าไหร่"** | Voice → STT → LLM → Dashboard API → TTS | Report |

---

## 9. Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] เลือก STT/TTS/LLM stack ให้ชัดเจน
- [ ] ตั้งค่า n8n-server + Cloudflare Workers
- [ ] PoC 1: บันทึกเสียง → STT → LLM → TTS (วงจรพื้นฐาน)
- [ ] Session Manager v1

### Phase 2: Intent Router + 1 System (Week 3-4)
- [ ] Intent Schema + LLM Prompt Design
- [ ] POS API adapter
- [ ] PoC 1-2 Complete

### Phase 3: Multi-System (Week 5-6)
- [ ] CRM, Booking, ERP adapters
- [ ] Plugin Architecture working
- [ ] PoC 3-5 Complete

### Phase 4: Production Hardening (Week 7-8)
- [ ] Fallback System
- [ ] Rate Limiting + Security
- [ ] Performance Optimization
- [ ] OpenClaw Voice Integration

---

## 10. Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-06-06 | **เลือก Edge TTS** เป็น default TTS ฟรี (รองลงมา Browser SpeechSynthesis) | ฟรี + ภาษาไทยธรรมชาติ, streaming support |
| 2026-06-06 | **DeepSeek V3** เป็น LLM หลัก (OpenRouter) | ถูกที่สุดที่ภาษาไทยดี |
| 2026-06-06 | **Web Speech API** เป็น STT หลัก | $0, client-side, zero latency |
| 2026-06-06 | **Plugin Architecture** — แต่ละ system register intent | ไม่ต้องแก้ Voice Layer core |
| 2026-06-06 | **Voice Layer ≠ POS** — ใช้กับทุกระบบ | ขยายได้ไม่จำกัด |

---

> 📌 **Next:** เปิด Tab ถัดไป — **OpenClaw Voice Integration Plan** (Part 2)
