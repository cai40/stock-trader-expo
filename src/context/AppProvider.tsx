import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { fetchHistory, fetchQuote } from '@/src/services/marketData';
import { executeTrade, maxBuyQuantity, portfolioEquity } from '@/src/services/portfolio';
import { movingAverageCrossoverSignals } from '@/src/services/strategy';
import { loadPortfolio, loadWatchlist, savePortfolio, saveWatchlist } from '@/src/storage/persistence';
import { ChartRange, Portfolio, Quote, Signal } from '@/src/types';

type AppContextValue = {
  watchlist: string[];
  quotes: Record<string, Quote>;
  portfolio: Portfolio;
  isLoading: boolean;
  errorMessage: string | null;
  refreshQuotes: () => Promise<void>;
  addSymbol: (symbol: string) => Promise<boolean>;
  removeSymbol: (symbol: string) => Promise<void>;
  buy: (symbol: string, quantity: number) => Promise<void>;
  sell: (symbol: string, quantity: number) => Promise<void>;
  sellAll: (symbol: string) => Promise<void>;
  fetchSymbolHistory: (symbol: string, range: ChartRange) => Promise<void>;
  history: Record<string, { range: ChartRange; bars: { date: string; close: number }[] }>;
  latestSignal: (symbol: string, range?: ChartRange) => Signal | null;
  equity: number;
  clearError: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<AppContextValue['history']>({});

  useEffect(() => {
    void (async () => {
      const [symbols, savedPortfolio] = await Promise.all([loadWatchlist(), loadPortfolio()]);
      setWatchlist(symbols);
      setPortfolio(savedPortfolio);
    })();
  }, []);

  const refreshQuotes = useCallback(async () => {
    if (watchlist.length === 0) {
      setQuotes({});
      return;
    }

    setIsLoading(true);
    try {
      const entries = await Promise.all(
        watchlist.map(async (symbol) => {
          try {
            const quote = await fetchQuote(symbol);
            return [symbol, quote] as const;
          } catch {
            return [symbol, null] as const;
          }
        }),
      );

      const next: Record<string, Quote> = {};
      for (const [symbol, quote] of entries) {
        if (quote) next[symbol] = quote;
      }
      setQuotes(next);
    } finally {
      setIsLoading(false);
    }
  }, [watchlist]);

  useEffect(() => {
    if (watchlist.length > 0) {
      void refreshQuotes();
    }
  }, [watchlist, refreshQuotes]);

  const addSymbol = useCallback(async (symbol: string) => {
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) return false;
    if (watchlist.includes(normalized)) {
      setErrorMessage(`${normalized} is already on your watchlist.`);
      return false;
    }

    try {
      await fetchQuote(normalized);
      const next = [...watchlist, normalized];
      setWatchlist(next);
      await saveWatchlist(next);
      return true;
    } catch {
      setErrorMessage(`Could not find symbol ${normalized}.`);
      return false;
    }
  }, [watchlist]);

  const removeSymbol = useCallback(async (symbol: string) => {
    const next = watchlist.filter((item) => item !== symbol);
    setWatchlist(next);
    setQuotes((current) => {
      const copy = { ...current };
      delete copy[symbol];
      return copy;
    });
    await saveWatchlist(next);
  }, [watchlist]);

  const persistPortfolio = useCallback(async (next: Portfolio) => {
    setPortfolio(next);
    await savePortfolio(next);
  }, []);

  const buy = useCallback(async (symbol: string, quantity: number) => {
    if (!portfolio) return;
    const quote = quotes[symbol];
    if (!quote || quantity <= 0) return;

    try {
      const next = executeTrade(portfolio, symbol, quantity, 'buy', quote.price);
      await persistPortfolio(next);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Trade failed.');
    }
  }, [portfolio, quotes, persistPortfolio]);

  const sell = useCallback(async (symbol: string, quantity: number) => {
    if (!portfolio) return;
    const quote = quotes[symbol];
    if (!quote || quantity <= 0) return;

    try {
      const next = executeTrade(portfolio, symbol, quantity, 'sell', quote.price);
      await persistPortfolio(next);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Trade failed.');
    }
  }, [portfolio, quotes, persistPortfolio]);

  const sellAll = useCallback(async (symbol: string) => {
    if (!portfolio) return;
    const quantity = portfolio.positions[symbol]?.quantity ?? 0;
    if (quantity > 0) {
      await sell(symbol, quantity);
    }
  }, [portfolio, sell]);

  const fetchSymbolHistory = useCallback(async (symbol: string, range: ChartRange) => {
    try {
      const bars = await fetchHistory(symbol, range);
      setHistory((current) => ({
        ...current,
        [symbol]: { range, bars },
      }));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not load chart.');
    }
  }, []);

  const latestSignal = useCallback((symbol: string, range: ChartRange = '6mo') => {
    const entry = history[symbol];
    const bars = entry?.bars ?? [];
    const signals = movingAverageCrossoverSignals(symbol, bars);
    return signals.at(-1) ?? null;
  }, [history]);

  const equity = useMemo(() => {
    if (!portfolio) return 0;
    const priceMap = Object.fromEntries(Object.entries(quotes).map(([symbol, quote]) => [symbol, quote.price]));
    return portfolioEquity(portfolio, priceMap);
  }, [portfolio, quotes]);

  const value = useMemo<AppContextValue | null>(() => {
    if (!portfolio) return null;

    return {
      watchlist,
      quotes,
      portfolio,
      isLoading,
      errorMessage,
      refreshQuotes,
      addSymbol,
      removeSymbol,
      buy,
      sell,
      sellAll,
      fetchSymbolHistory,
      history,
      latestSignal,
      equity,
      clearError: () => setErrorMessage(null),
    };
  }, [
    watchlist,
    quotes,
    portfolio,
    isLoading,
    errorMessage,
    refreshQuotes,
    addSymbol,
    removeSymbol,
    buy,
    sell,
    sellAll,
    fetchSymbolHistory,
    history,
    latestSignal,
    equity,
  ]);

  if (!value) return null;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export { maxBuyQuantity };
