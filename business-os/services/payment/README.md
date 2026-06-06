# BOS Payment Module

Stripe + QR PromptPay subscription management for WPilot Business OS.

## Architecture

```
User ──→ Nginx (:80) ──→ Payment Service (:8122) ──→ SQLite (.db)
                              │
                   ┌──────────┼──────────┐
                   ▼          ▼          ▼
               Stripe API   ERP MCP   WPilot Engine
                            (:18789)   (:8118)
```

## API Endpoints

### Public
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/payment/health` | Health check |
| GET | `/api/payment/checkout/config` | Plans + Stripe key for frontend |

### Checkout
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/payment/checkout/create-session` | Create Stripe Checkout session |
| POST | `/api/payment/checkout/portal` | Stripe Customer Portal session |
| POST | `/api/payment/checkout/setup-products` | Auto-create Stripe Products/Prices |

### Subscriptions
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/payment/subscriptions/plans` | List plans |
| GET | `/api/payment/subscriptions/:customerId` | Customer's active sub |
| GET | `/api/payment/subscriptions/` | All subs (query: customerId) |
| PUT | `/api/payment/subscriptions/:customerId/change` | Change plan |
| POST | `/api/payment/subscriptions/:customerId/cancel` | Cancel subscription |

### Invoices
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/payment/invoices/` | List invoices |
| GET | `/api/payment/invoices/upcoming/:customerId` | Upcoming invoice |

### QR PromptPay
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/payment/qr/generate` | Generate dynamic QR |
| POST | `/api/payment/qr/verify` | Verify payment (manual/callback) |
| GET | `/api/payment/qr/status/:paymentId` | QR payment status |
| GET | `/api/payment/qr/list` | All QR payments |
| POST | `/api/payment/qr/admin-confirm` | Admin manual confirm |

### Webhook
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/payment/webhook/stripe` | Stripe events |

### Admin
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/payment/admin/stats` | Stats |
| POST | `/api/payment/admin/reset` | Factory reset |
| POST | `/api/payment/admin/seed` | Seed test data |

## Plans

| Plan | Price | Features |
|------|-------|----------|
| Solo | $19/mo | 1 site, AI auto-update, 20 content/mo, 50 images/mo |
| Business | $79/mo | 5 sites, auto rollback, 200 content/mo, 500 images/mo, 20 videos/mo, ERP sync, priority support |
| Agency | $199/mo | 25 sites, unlimited, white-label, API, multi-user, dedicated support |

## Setup

1. **Stripe Keys** — Set in `.env`:
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `STRIPE_PUBLISHABLE_KEY=pk_live_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...`

2. **Auto-setup Products**: `POST /api/payment/checkout/setup-products`
   Creates 3 products + prices in Stripe (Solo/Business/Agency).

3. **Webhook**: Configure Stripe Dashboard → Webhooks → endpoint:
   `https://wpilot.ai/api/payment/webhook/stripe`
   Subscribe to: `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, `customer.subscription.deleted`

4. **Notification** (optional): Set `LINE_NOTIFY_TOKEN` and/or `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` in `.env`.

## Cron Jobs

| Job | Schedule | Script | Purpose |
|-----|----------|--------|---------|
| billing-daily | 09:00 BKK | `scripts/billing-cron.js` | Check expiring subscriptions |
| qr-cleanup | Every hour | `scripts/cleanup-qr.js` | Log expired QR payments |

## Test

```bash
./scripts/test-payment.sh
```
