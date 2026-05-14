#!/usr/bin/env bash
# Check bundle size budgets for production build
# Fails CI if any chunk exceeds the limit.

set -euo pipefail

DIST="${1:-dist}"
MAX_JS_KB=500     # max for any single JS chunk
MAX_TOTAL_KB=2048 # max total JS payload

echo "=== Bundle Size Check ==="

total_kb=0
exceeded=0

while IFS= read -r file; do
  size_bytes=$(stat -c %s "$file" 2>/dev/null || stat -f %z "$file")
  size_kb=$(( size_bytes / 1024 ))
  total_kb=$(( total_kb + size_kb ))

  if [ "$size_kb" -gt "$MAX_JS_KB" ]; then
    echo "FAIL: $file is ${size_kb}KB (limit: ${MAX_JS_KB}KB)"
    exceeded=1
  else
    echo "  OK: $file — ${size_kb}KB"
  fi
done < <(find "$DIST" -name "*.js" -not -name "sw.js")

echo ""
echo "Total JS payload: ${total_kb}KB (limit: ${MAX_TOTAL_KB}KB)"

if [ "$total_kb" -gt "$MAX_TOTAL_KB" ]; then
  echo "FAIL: Total JS payload exceeds ${MAX_TOTAL_KB}KB"
  exceeded=1
fi

if [ "$exceeded" -eq 1 ]; then
  echo ""
  echo "Bundle size check FAILED"
  exit 1
else
  echo "Bundle size check PASSED"
fi
