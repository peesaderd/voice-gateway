# 🎙️ Voice Gateway — Blueprint (แก้แล้ว Implementable)

> ส่วนหนึ่งของ Voice Layer Platform | ไม่กระทบโครงสร้าง OpenClaw

## Architecture (ใช้งานได้จริง)

```
┌───────────────────────────────────────┐
│  Browser (Cloudflare Pages / Vercel)   │
│                                        │
│  🎤 Web Speech API → text              │
│  🔊 Web Speech API ← TTS (พูดออกไทย)   │
│  ↓ POST /api/voice                     │
│  ↑ JSON { reply: "..." }              │
└────────────┬──────────────────────────┘
             │
             ▼
┌───────────────────────────────────────┐
│  Backend (n8n-server — Express)       │
│                                        │
│  POST /api/voice                       │
│  → forward request ไป Gateway API ♻️  │
│  → รอ response (synchronous)          │
│  → ส่งกลับ → Frontend TTS             │
└────────────┬──────────────────────────┘
             │
             ▼
┌───────────────────────────────────────┐
│  OpenClaw Gateway (127.0.0.1:18789)   │
│                                        │
│  agentTurn → isolated session          │
│  model: deepseek/deepseek-chat (fixed) │
│  lightContext: true                    │
│  No webhook — รอ response ตรงๆ        │
└───────────────────────────────────────┘
```

## Key Fixes

| ปัญหา | วิธีแก้ |
|-------|--------|
| Edge TTS CORS | ใช้ `SpeechSynthesisUtterance` แทน — browser native, CORS ไม่มีปัญหา |
| OpenClaw ไม่มี webhook delivery | ส่ง request → รอ response แบบ synchronous |
| isolated session ไม่มี memory | ใช้ `sessionId: "voice-pos-session"` + sessionTarget เดิม → จำ context ข้ามครั้ง |
| session ปน WebChat? | session ID "voice-pos-session" คือ session แยก — ไม่ปนกับ main session |
| Fallback model | `model: "deepseek/deepseek-chat"` ผูกตายใน prompt |

## Cost

| Component | Tech | Cost |
|-----------|------|------|
| Frontend | Static HTML+JS | $0 |
| STT | Web Speech API | $0 |
| TTS | SpeechSynthesisUtterance | $0 |
| Backend | Express (n8n-server) | $0 extra |
| LLM | DeepSeek V3 (OpenRouter) | ~$0.14/1M tokens |
| **Total** | | **$2-5/เดือน** |

## Memory Strategy

- sessionId: "voice-pos-session" ใช้ session เดิมทุกครั้ง
- จำ context 3-5 turns ล่าสุด
- ถ้าเริ่มหัวข้อใหม่ → auto-clear (หรือ TBD)
- ถ้า balloon ยาวเกิน → ใช้ lightContext หรือ inject summary

## ไฟล์ที่จะสร้าง

| ไฟล์ | Path | หน้าที่ |
|------|------|--------|
| `index.html` | `projects/voice-pos/frontend/` | Push-to-Talk UI |
| `app.js` | `projects/voice-pos/frontend/` | Web Speech API + fetch |
| `server.js` | `projects/voice-pos/backend/` | Express proxy → Gateway API |
| `ecosystem.config.js` | `projects/voice-pos/backend/` | PM2 config |

## Deploy

```bash
cd /home/openhands/.openclaw/workspace/projects/voice-pos/backend/
npm init -y
npm install express cors dotenv
cp .env.example .env  # แก้ GATEWAY_URL
node server.js        # test
pm2 start ecosystem.config.js
```

Frontend → Cloudflare Pages หรือ Vercel หรือเปิดตรงๆ จาก VPS ก็ได้
