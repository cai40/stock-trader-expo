# MEMO — Stock Trader (Expo)

Handover memo for humans and agents resuming work. **Read this first.**

## Current state

- **v0.1** — Expo app with watchlist, quotes, charts, paper portfolio, SMA crossover signals
- **Repo:** https://github.com/cai40/stock-trader-expo
- **Related:** [`stock-trader`](https://github.com/cai40/stock-trader) (Python), [`stock-trader-ios`](https://github.com/cai40/stock-trader-ios) (SwiftUI)
- **Run:** `npx expo start` → scan QR in Expo Go
- **Market data:** Yahoo Finance chart API (no API key)
- **Persistence:** AsyncStorage (`watchlist.symbols`, `portfolio.json`)

## Priorities (next)

1. Swipe-to-delete on watchlist rows
2. Settings screen (starting cash, SMA windows)
3. Price alerts with `expo-notifications`
4. Shared strategy/backtest parity with Python CLI

## Change log (newest first — one line per update)

- `2026-07-02` — Add Cursor workspace files and rules so agents open as stock-trader-expo, not snoreguard.
- `2026-07-02` — Add GitHub Pages web deploy workflow so the app can be used on iPhone Safari without a Mac/PC.
- `2026-07-02` — Initial Expo app: watchlist, quotes, charts, paper portfolio, SMA signals, README, agent docs.
