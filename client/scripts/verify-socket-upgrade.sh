#!/usr/bin/env bash
set -euo pipefail
KEY=$(head -c 16 /dev/urandom | base64)
RESPONSE=$(curl -sS --include --max-time 5 \
  -H "Connection: Upgrade" \
  -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Key: $KEY" \
  -H "Sec-WebSocket-Version: 13" \
  -H "Origin: http://localhost:5173" \
  "http://localhost:5150/socket.io/?EIO=4&transport=websocket" 2>&1 | head -3)
echo "$RESPONSE"
echo "$RESPONSE" | grep -q "^HTTP/1.1 101" || { echo "expected 101 Switching Protocols" >&2; exit 1; }
echo "socket.io upgrade verified"
