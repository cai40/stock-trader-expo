#!/usr/bin/env bash
set -euo pipefail

# Creates a parent folder with all Stock Trader repos + a Cursor workspace file.
PARENT="${1:-$HOME/stock-trader-workspace}"

mkdir -p "$PARENT"
cd "$PARENT"

clone_if_missing() {
  local dir="$1"
  local url="$2"
  if [[ ! -d "$dir/.git" ]]; then
    git clone "$url" "$dir"
  else
    echo "Already cloned: $dir"
  fi
}

clone_if_missing stock-trader-expo https://github.com/cai40/stock-trader-expo.git
clone_if_missing stock-trader-ios https://github.com/cai40/stock-trader-ios.git
clone_if_missing stock-trader https://github.com/cai40/stock-trader.git

cp -f stock-trader-expo/stock-trader.code-workspace "$PARENT/stock-trader.code-workspace"

echo ""
echo "Done. Open in Cursor:"
echo "  $PARENT/stock-trader.code-workspace"
echo ""
echo "Or open a single repo:"
echo "  $PARENT/stock-trader-expo/stock-trader-expo.code-workspace"
