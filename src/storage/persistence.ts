import AsyncStorage from '@react-native-async-storage/async-storage';

import { createPortfolio } from '@/src/services/portfolio';
import { DEFAULT_CASH, DEFAULT_WATCHLIST, Portfolio } from '@/src/types';

const WATCHLIST_KEY = 'watchlist.symbols';
const PORTFOLIO_KEY = 'portfolio.json';

export async function loadWatchlist(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(WATCHLIST_KEY);
  if (!raw) return [...DEFAULT_WATCHLIST];
  try {
    const parsed = JSON.parse(raw) as string[];
    return parsed.map((symbol) => symbol.toUpperCase());
  } catch {
    return [...DEFAULT_WATCHLIST];
  }
}

export async function saveWatchlist(symbols: string[]): Promise<void> {
  await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(symbols.map((s) => s.toUpperCase())));
}

export async function loadPortfolio(): Promise<Portfolio> {
  const raw = await AsyncStorage.getItem(PORTFOLIO_KEY);
  if (!raw) return createPortfolio(DEFAULT_CASH);
  try {
    return JSON.parse(raw) as Portfolio;
  } catch {
    return createPortfolio(DEFAULT_CASH);
  }
}

export async function savePortfolio(portfolio: Portfolio): Promise<void> {
  await AsyncStorage.setItem(PORTFOLIO_KEY, JSON.stringify(portfolio));
}
