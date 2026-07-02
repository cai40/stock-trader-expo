export type OrderSide = 'buy' | 'sell';

export type SignalAction = 'buy' | 'sell' | 'hold';

export type ChartRange = '1mo' | '3mo' | '6mo' | '1y';

export interface Quote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: string;
}

export interface PriceBar {
  date: string;
  close: number;
}

export interface Position {
  symbol: string;
  quantity: number;
  averageCost: number;
}

export interface Trade {
  id: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  timestamp: string;
}

export interface Signal {
  symbol: string;
  action: SignalAction;
  timestamp: string;
  reason: string;
}

export interface Portfolio {
  cash: number;
  positions: Record<string, Position>;
  trades: Trade[];
}

export const CHART_RANGES: { key: ChartRange; label: string }[] = [
  { key: '1mo', label: '1M' },
  { key: '3mo', label: '3M' },
  { key: '6mo', label: '6M' },
  { key: '1y', label: '1Y' },
];

export const DEFAULT_WATCHLIST = ['AAPL', 'MSFT', 'GOOGL', 'NVDA'];

export const DEFAULT_CASH = 10_000;
