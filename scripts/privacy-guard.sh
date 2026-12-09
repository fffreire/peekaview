#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

files=(engine.html index.html scenes/*.js)
pattern='https?://|fetch[[:space:]]*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|document\.cookie|navigator\.geolocation|getUserMedia|importScripts|new[[:space:]]+(Shared)?Worker|serviceWorker|eval[[:space:]]*\(|new[[:space:]]+Function|<iframe|localStorage|sessionStorage|indexedDB|caches\.|<link[^>]*href=|<img[^>]*src=|<script[^>]*src='

status=0
if grep -nEi "$pattern" "${files[@]}"; then
  echo "privacy-guard: forbidden network, tracking, storage or eval usage found (see CONTRIBUTING.md)"
  status=1
fi

cp index.html /tmp/index.committed.html
python3 build.py >/dev/null
if ! cmp -s index.html /tmp/index.committed.html; then
  echo "privacy-guard: index.html is out of date; run python3 build.py and commit it"
  status=1
fi
cp /tmp/index.committed.html index.html
exit $status
