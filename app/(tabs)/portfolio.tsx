import { useCallback } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useApp } from '@/src/context/AppProvider';
import { getPosition } from '@/src/services/portfolio';

export default function PortfolioScreen() {
  const { portfolio, quotes, equity, refreshQuotes, isLoading } = useApp();

  const positions = Object.values(portfolio.positions)
    .filter((position) => position.quantity > 0)
    .sort((a, b) => a.symbol.localeCompare(b.symbol));

  const renderHeader = useCallback(
    () => (
      <View style={styles.summary}>
        <Text style={styles.label}>Cash</Text>
        <Text style={styles.value}>${portfolio.cash.toFixed(2)}</Text>
        <Text style={styles.label}>Equity</Text>
        <Text style={styles.value}>${equity.toFixed(2)}</Text>
        <Text style={styles.label}>Positions</Text>
        <Text style={styles.value}>{positions.length}</Text>
      </View>
    ),
    [portfolio.cash, equity, positions.length],
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={portfolio.trades}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <>
          {renderHeader()}
          <Text style={styles.sectionTitle}>Holdings</Text>
          {positions.length === 0 ? (
            <Text style={styles.empty}>No positions yet. Buy shares from a symbol screen.</Text>
          ) : (
            positions.map((position) => {
              const quote = quotes[position.symbol];
              const price = quote?.price ?? position.averageCost;
              const value = position.quantity * price;
              return (
                <View key={position.symbol} style={styles.card}>
                  <Text style={styles.symbol}>{position.symbol}</Text>
                  <Text style={styles.detail}>
                    {position.quantity} shares @ ${position.averageCost.toFixed(2)}
                  </Text>
                  <Text style={styles.detail}>Value: ${value.toFixed(2)}</Text>
                </View>
              );
            })
          )}
          <Text style={styles.sectionTitle}>Recent Trades</Text>
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.symbol}>
            {item.side.toUpperCase()} {item.symbol}
          </Text>
          <Text style={styles.detail}>
            {item.quantity} @ ${item.price.toFixed(2)}
          </Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No trades yet.</Text>}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refreshQuotes} />}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 16,
    gap: 8,
  },
  summary: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  label: {
    color: '#6B7280',
    marginTop: 8,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  symbol: {
    fontSize: 16,
    fontWeight: '700',
  },
  detail: {
    color: '#4B5563',
    marginTop: 4,
  },
  empty: {
    color: '#6B7280',
    marginBottom: 8,
  },
});
