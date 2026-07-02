import { OrderSide, Portfolio, Position, Trade } from '@/src/types';

export class PortfolioError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PortfolioError';
  }
}

export function createPortfolio(cash = 10_000): Portfolio {
  return { cash, positions: {}, trades: [] };
}

export function getPosition(portfolio: Portfolio, symbol: string): Position {
  return portfolio.positions[symbol] ?? { symbol, quantity: 0, averageCost: 0 };
}

export function portfolioEquity(portfolio: Portfolio, quotes: Record<string, number>): number {
  const holdings = Object.values(portfolio.positions).reduce((total, position) => {
    if (position.quantity <= 0) return total;
    const price = quotes[position.symbol] ?? position.averageCost;
    return total + position.quantity * price;
  }, 0);

  return portfolio.cash + holdings;
}

export function maxBuyQuantity(portfolio: Portfolio, price: number): number {
  if (price <= 0) return 0;
  return Math.floor(portfolio.cash / price);
}

export function executeTrade(
  portfolio: Portfolio,
  symbol: string,
  quantity: number,
  side: OrderSide,
  price: number,
): Portfolio {
  if (quantity <= 0) {
    throw new PortfolioError('Quantity must be greater than zero.');
  }

  const next: Portfolio = {
    cash: portfolio.cash,
    positions: { ...portfolio.positions },
    trades: [...portfolio.trades],
  };

  const current = getPosition(next, symbol);
  let updated = { ...current };

  if (side === 'buy') {
    const cost = quantity * price;
    if (cost > next.cash) {
      throw new PortfolioError('Not enough cash for this order.');
    }
    next.cash -= cost;
    const totalCost = updated.quantity * updated.averageCost + quantity * price;
    updated.quantity += quantity;
    updated.averageCost = updated.quantity > 0 ? totalCost / updated.quantity : 0;
  } else {
    if (quantity > updated.quantity) {
      throw new PortfolioError('Not enough shares to sell.');
    }
    next.cash += quantity * price;
    updated.quantity -= quantity;
    if (updated.quantity === 0) {
      updated.averageCost = 0;
    }
  }

  if (updated.quantity > 0) {
    next.positions[symbol] = updated;
  } else {
    delete next.positions[symbol];
  }

  const trade: Trade = {
    id: `${symbol}-${Date.now()}`,
    symbol,
    side,
    quantity,
    price,
    timestamp: new Date().toISOString(),
  };

  next.trades = [trade, ...next.trades];
  return next;
}
