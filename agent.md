# agent.md — Stock Trader (Expo)

Instructions for AI assistants and automation working in this repository.

## Project map

- **Screens:** `app/` — Expo Router tabs (`Watchlist`, `Portfolio`) + `app/symbol/[symbol].tsx` detail
- **State:** `src/context/AppProvider.tsx` — watchlist, quotes, portfolio, history, errors
- **Services:** `src/services/` — Yahoo Finance client, portfolio math, SMA strategy
- **Storage:** `src/storage/persistence.ts` — AsyncStorage for watchlist + portfolio
- **UI components:** `components/` — `QuoteRow`, `PriceChart`
- **Handover memo:** `MEMO.md` (build state, change log — **read first**)
- **Docs:** `README.md`
- **Related repos:** [`stock-trader`](https://github.com/cai40/stock-trader), [`stock-trader-ios`](https://github.com/cai40/stock-trader-ios)

## Repository standing rules (always apply)

1. **After every code change:** update documentation **without asking**:
   - `MEMO.md` — prepend one line to **Change log (newest first)**
   - `README.md` — when setup, architecture, or user-facing behavior changes

2. **Change log format:** `` `YYYY-MM-DD` — Short imperative summary; touch paths if helpful. ``

3. **Scope:** Keep edits proportional. No drive-by refactors.

4. **Disclaimer:** Paper-trading / educational app only. No live brokerage integration without explicit approval.

5. **Git:** Focused commits; `git push` when the user asks to publish. No force-push to `main` unless instructed.

6. **Validate:** Run `npx tsc --noEmit` and `npx expo export --platform web` (or `npx expo start` smoke test) before finalizing non-trivial changes.

## Architecture rules

- Business logic lives in `src/services/`, not in screen components.
- `AppProvider` is the single source of truth; screens call context methods.
- Market data stays behind `src/services/marketData.ts`.
- Do not add heavyweight charting SDKs without approval; prefer `react-native-svg` charts.
- No backend, cloud sync, or brokerage APIs without explicit approval.

## Expo-specific guidance

- Use **Expo SDK 57** docs: https://docs.expo.dev/versions/v57.0.0/
- Prefer `npx expo install <package>` for native deps to match SDK versions.
- Test primary flow in **Expo Go** (phone QR scan) — avoid assuming Xcode is available.
- Typed routes are enabled (`experiments.typedRoutes`).

## Testing rules

- Portfolio/strategy unit logic should remain pure functions testable without React Native.
- Do not require network in unit tests; mock `fetch` for market data tests when added.
- Manual test checklist: add symbol → view chart → buy → sell → portfolio updates → relaunch app persists state.

## Security

- Never commit API keys, brokerage tokens, or user PATs.
- Yahoo Finance is read-only public data in v1.

## Default philosophy

Smallest possible change. Preserve patterns. When in doubt: **change less code.**
