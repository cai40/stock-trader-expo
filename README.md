# Stock Trader (Expo)

Cross-platform **React Native / Expo** app for tracking stocks, paper trading, and viewing SMA crossover signals. Test instantly on your phone with **Expo Go** — no Xcode required.

Related repos:
- [`cai40/stock-trader`](https://github.com/cai40/stock-trader) — Python CLI/backtesting
- [`cai40/stock-trader-ios`](https://github.com/cai40/stock-trader-ios) — native SwiftUI iPhone app

## Features

- **Watchlist** — add/remove tickers, live quotes, pull to refresh
- **Symbol detail** — price chart, SMA signal, paper buy/sell
- **Portfolio** — cash, equity, holdings, trade history
- **Local storage** — watchlist and portfolio saved on device

## Open in Cursor (correct project name)

Chats are labeled by the **folder you open**. To stop seeing `snoreguard` on Stock Trader work:

### Option A — Expo app only (recommended)

```bash
git clone https://github.com/cai40/stock-trader-expo.git
cd stock-trader-expo
```

In Cursor: **File → Open Folder** → select the `stock-trader-expo` folder  
—or double-click **`stock-trader-expo.code-workspace`**

New agents will show **stock-trader-expo**, not snoreguard.

### Option B — All Stock Trader repos

Clone the three repos as siblings, copy `stock-trader.code-workspace` into the parent folder, and open that workspace file in Cursor.

### Cloud Agent

Start a **new Cloud Agent** from https://github.com/cai40/stock-trader-expo (not from snoreguard).

## Quick start

```bash
git clone https://github.com/cai40/stock-trader-expo.git
cd stock-trader-expo
npm install
npx expo start
```

Then:

1. Install **Expo Go** on your iPhone or Android phone
2. Scan the QR code from the terminal
3. Add symbols like `AAPL` or `MSFT`

### iPhone without a Mac/PC

Open the web app in Safari (deployed via GitHub Pages):

**https://cai40.github.io/stock-trader-expo/**

Tap **Share → Add to Home Screen** to pin it like an app.

### Phone with Expo Go (needs a computer once)

```bash
npx expo start
```

Scan the QR code with **Expo Go**.

### Other run targets

```bash
npm run web      # browser preview
npm run android  # Android emulator/device
npm run ios      # iOS simulator (macOS only)
```

## Project layout

```
stock-trader-expo/
├── app/                 # Expo Router screens
├── src/
│   ├── context/         # AppProvider state
│   ├── services/        # market data, portfolio, strategy
│   └── storage/         # AsyncStorage persistence
├── components/
├── agent.md
└── MEMO.md
```

## Development

- **Agent instructions:** [`agent.md`](agent.md)
- **Handover memo:** [`MEMO.md`](MEMO.md)

## Market data

Quotes and charts use the public Yahoo Finance chart API. No API key is required for basic usage.

## Disclaimer

Stock Trader is for **educational and research purposes only**. It does not connect to live brokerages and is not financial advice.
