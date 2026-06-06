#!/usr/bin/env node
/**
 * Billing Cron — Runs daily to:
 * - Check subscriptions expiring in 3 days / 1 day
 * - Mark overdue subscriptions as past_due
 * - Log everything to payment DB
 *
 * Usage: node billing-cron.js [dry-run]
 */
const http = require('http');
const https = require('https');

const PAYMENT_URL = process.env.PAYMENT_URL || 'http://localhost:8122';
const ADMIN_KEY = process.env.ADMIN_API_KEY || 'bos_payment_admin_2026';
const DRY_RUN = process.argv.includes('dry-run');

async function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, PAYMENT_URL);
    const lib = url.protocol === 'https:' ? https : http;
    const opts = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ADMIN_KEY,
      },
    };
    const req = lib.request(opts, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve({ raw: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  console.log(`[billing-cron] ${new Date().toISOString()} — Checking subscriptions...`);
  if (DRY_RUN) console.log('[billing-cron] DRY RUN — no changes will be made');

  // 1. Get all subscriptions
  const subs = await request('GET', '/api/payment/subscriptions/');
  if (!Array.isArray(subs)) {
    console.log('[billing-cron] No subscriptions found or error');
    return;
  }

  const now = new Date();
  const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const in1Day = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
  const pastDue = [];
  const expiringSoon = [];

  for (const sub of subs) {
    if (sub.status !== 'active' && sub.status !== 'trialing') continue;

    const periodEnd = new Date(sub.period_end || sub.periodEnd);

    // Past due — expired more than 1 day ago
    if (periodEnd < now && sub.cancel_at_period_end) {
      pastDue.push(sub);
      console.log(`  ⚠️  ${sub.customer_id || sub.customerId} — expired ${periodEnd.toISOString()}, marking past_due`);
      if (!DRY_RUN) {
        await request('PUT', `/api/payment/subscriptions/${sub.customer_id || sub.customerId}/cancel`, { force: true });
      }
    }

    // Expiring within 3 days
    if (periodEnd <= in3Days && periodEnd > now) {
      const daysLeft = Math.ceil((periodEnd - now) / (1000 * 60 * 60 * 24));
      expiringSoon.push({ sub, daysLeft });

      if (daysLeft <= 1) {
        console.log(`  🔴  ${sub.customer_id || sub.customerId} — expires in ${daysLeft} day(s)!`);
      } else {
        console.log(`  🟡  ${sub.customer_id || sub.customerId} — expires in ${daysLeft} day(s)`);
      }
    }
  }

  console.log(`\n[billing-cron] Summary: ${subs.length} total, ${expiringSoon.length} expiring soon, ${pastDue.length} past due`);
  console.log(`[billing-cron] Done at ${new Date().toISOString()}`);
}

main().catch((e) => {
  console.error('[billing-cron] Fatal:', e.message);
  process.exit(1);
});
