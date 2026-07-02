import { ChartRange, PriceBar, Quote } from '@/src/types';

type YahooChartResponse = {
  chart: {
    result: Array<{
      meta: {
        regularMarketPrice?: number;
        regularMarketChange?: number;
        regularMarketChangePercent?: number;
      };
      timestamp?: number[];
      indicators: {
        quote: Array<{ close?: Array<number | null> }>;
      };
    }>;
  };
};

export class MarketDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MarketDataError';
  }
}

export async function fetchQuote(symbol: string): Promise<Quote> {
  const normalized = symbol.toUpperCase();
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${normalized}?interval=1d&range=1d`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new MarketDataError(`Could not load quote for ${normalized}`);
  }

  const payload = (await response.json()) as YahooChartResponse;
  const meta = payload.chart.result?.[0]?.meta;

  if (!meta?.regularMarketPrice) {
    throw new MarketDataError(`No quote found for ${normalized}`);
  }

  return {
    symbol: normalized,
    price: meta.regularMarketPrice,
    change: meta.regularMarketChange ?? 0,
    changePercent: meta.regularMarketChangePercent ?? 0,
    timestamp: new Date().toISOString(),
  };
}

export async function fetchHistory(symbol: string, range: ChartRange): Promise<PriceBar[]> {
  const normalized = symbol.toUpperCase();
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${normalized}?interval=1d&range=${range}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new MarketDataError(`Could not load history for ${normalized}`);
  }

  const payload = (await response.json()) as YahooChartResponse;
  const result = payload.chart.result?.[0];

  if (!result) {
    throw new MarketDataError(`No history found for ${normalized}`);
  }

  const timestamps = result.timestamp ?? [];
  const closes = result.indicators.quote?.[0]?.close ?? [];
  const bars: PriceBar[] = [];

  for (let index = 0; index < Math.min(timestamps.length, closes.length); index += 1) {
    const close = closes[index];
    if (close == null) continue;
    bars.push({
      date: new Date(timestamps[index] * 1000).toISOString(),
      close,
    });
  }

  return bars;
}
