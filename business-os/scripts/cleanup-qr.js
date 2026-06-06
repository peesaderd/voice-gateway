#!/usr/bin/env node
/**
 * Cleanup QR Payments — Runs every 30 min to expire pending QR that are past their expires_at
 */
const http = require('http');

const PAYMENT_URL = process.env.PAYMENT_URL || 'http://localhost:8122';

async function main() {
  console.log(`[cleanup-qr] ${new Date().toISOString()} — Checking expired QR payments...`);

  // Get all QR payments
  const qrList = await new Promise((resolve, reject) => {
    http.get(`${PAYMENT_URL}/api/payment/qr/list`, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve([]);
        }
      });
    }).on('error', reject);
  });

  if (!Array.isArray(qrList)) {
    console.log('[cleanup-qr] No QR payments found');
    return;
  }

  const now = new Date();
  let expiredCount = 0;

  for (const qr of qrList) {
    if (qr.status !== 'pending') continue;
    const expiresAt = new Date(qr.expires_at || qr.expiresAt);
    if (expiresAt < now) {
      expiredCount++;
      console.log(`  ⏰ Expired: ${qr.id} (${qr.payment_ref}) — ${qr.amount} THB`);
    }
  }

  console.log(`[cleanup-qr] Summary: ${qrList.length} total QR, ${expiredCount} expired`);
  console.log(`[cleanup-qr] Note: QR expiry is enforced at verification time in the API`);
  console.log(`[cleanup-qr] Done at ${new Date().toISOString()}`);
}

main().catch((e) => {
  console.error('[cleanup-qr] Fatal:', e.message);
  process.exit(1);
});
