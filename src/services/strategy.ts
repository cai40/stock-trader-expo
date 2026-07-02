import { PriceBar, Signal } from '@/src/types';

export function movingAverageCrossoverSignals(
  symbol: string,
  history: PriceBar[],
  fastWindow = 20,
  slowWindow = 50,
): Signal[] {
  if (history.length < slowWindow) return [];

  const signals: Signal[] = [];
  let previousFast: number | undefined;
  let previousSlow: number | undefined;

  for (let index = slowWindow - 1; index < history.length; index += 1) {
    const closes = history.slice(0, index + 1).map((bar) => bar.close);
    const fast = average(closes.slice(-fastWindow));
    const slow = average(closes.slice(-slowWindow));

    if (previousFast != null && previousSlow != null) {
      if (previousFast <= previousSlow && fast > slow) {
        signals.push({
          symbol,
          action: 'buy',
          timestamp: history[index].date,
          reason: `${fastWindow}-day SMA crossed above ${slowWindow}-day SMA`,
        });
      } else if (previousFast >= previousSlow && fast < slow) {
        signals.push({
          symbol,
          action: 'sell',
          timestamp: history[index].date,
          reason: `${fastWindow}-day SMA crossed below ${slowWindow}-day SMA`,
        });
      }
    }

    previousFast = fast;
    previousSlow = slow;
  }

  return signals;
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
