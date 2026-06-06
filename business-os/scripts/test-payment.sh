#!/usr/bin/env bash
# test-payment.sh — Test Payment Module Endpoints
# Usage: ./test-payment.sh [base_url]
set -euo pipefail

BASE="${1:-http://localhost:8122}"
PASS=0
FAIL=0

green() { echo -e "\033[32m✓ $1\033[0m"; }
red()   { echo -e "\033[31m✗ $1\033[0m"; }
sep()   { echo "──────────────────────────────────────"; }

test_endpoint() {
  local method="$1" path="$2" label="$3" expect="$4" data="$5"
  local resp
  if [ -n "$data" ]; then
    resp=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" "${BASE}${path}" \
      -H "Content-Type: application/json" -d "$data" 2>/dev/null || echo "000")
  else
    resp=$(curl -s -o /dev/null -w "%{http_code}" "${BASE}${path}" 2>/dev/null || echo "000")
  fi
  if [ "$resp" = "$expect" ]; then
    green "$label → $resp"
    PASS=$((PASS+1))
  else
    red "$label → got $resp, expected $expect"
    FAIL=$((FAIL+1))
  fi
}

echo "🧪 Payment Module Tests"
sep

# Health
test_endpoint GET  "/api/payment/health"             "Health check"           "200" ""

# Public endpoints
test_endpoint GET  "/api/payment/checkout/config"    "Checkout config"        "200" ""
test_endpoint GET  "/api/payment/subscriptions/plans" "Plans list"             "200" ""
test_endpoint GET  "/api/payment/subscriptions/"     "All subscriptions"      "200" ""
test_endpoint GET  "/api/payment/invoices/"          "All invoices"           "200" ""

# Checkout session (will fail on Stripe keys but should return 400 for missing params)
test_endpoint POST "/api/payment/checkout/create-session" "Checkout session (missing params)" "400" '{}'

# QR generate (missing params)
test_endpoint POST "/api/payment/qr/generate"        "QR generate (missing)"  "400" '{}'
test_endpoint GET  "/api/payment/qr/list"            "QR list"                "200" ""

# Admin
test_endpoint GET  "/api/payment/admin/stats"        "Admin stats"            "200" ""

sep
echo "✅ Passed: $PASS  ❌ Failed: $FAIL"
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
