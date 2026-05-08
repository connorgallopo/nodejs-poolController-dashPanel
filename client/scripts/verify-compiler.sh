#!/usr/bin/env bash
set -euo pipefail
DIST="${1:-client/dist}"
if grep -rqE 'react-compiler-runtime|_c\(|t0\.useMemoCache|c\(\d+\)' "$DIST/assets" 2>/dev/null; then
  echo "react compiler markers present"
  exit 0
fi
echo "react compiler markers NOT found in $DIST" >&2
exit 1
