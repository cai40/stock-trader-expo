import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PriceChart } from '@/components/PriceChart';
import { maxBuyQuantity, useApp } from '@/src/context/AppProvider';
import { getPosition } from '@/src/services/portfolio';
import { CHART_RANGES, ChartRange } from '@/src/types';

export default function SymbolDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const normalized = (symbol ?? '').toUpperCase();
  const {
    quotes,
    portfolio,
    buy,
    sell,
    sellAll,
    fetchSymbolHistory,
    history,
    latestSignal,
    removeSymbol,
  } = useApp();

  const [range, setRange] = useState<ChartRange>('6mo');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const quote = quotes[normalized];
  const bars = history[normalized]?.bars ?? [];
  const signal = latestSignal(normalized, range);
  const position = getPosition(portfolio, normalized);
  const maxBuy = quote ? maxBuyQuantity(portfolio, quote.price) : 0;

  useEffect(() => {
    if (!normalized) return;
    setLoading(true);
    void fetchSymbolHistory(normalized, range).finally(() => setLoading(false));
  }, [normalized, range, fetchSymbolHistory]);

  if (!normalized) {
    return (
      <View style={styles.centered}>
        <Text>Missing symbol.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {quote ? (
        <View>
          <Text style={styles.price}>${quote.price.toFixed(2)}</Text>
          <Text style={[styles.change, quote.change >= 0 ? styles.positive : styles.negative]}>
            {quote.change >= 0 ? '+' : ''}
            {quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
          </Text>
        </View>
      ) : (
        <ActivityIndicator />
      )}

      <View style={styles.rangeRow}>
        {CHART_RANGES.map((item) => (
          <Pressable
            key={item.key}
            style={[styles.rangeChip, range === item.key && styles.rangeChipActive]}
            onPress={() => setRange(item.key)}>
            <Text style={[styles.rangeText, range === item.key && styles.rangeTextActive]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? <ActivityIndicator style={{ marginVertical: 24 }} /> : <PriceChart bars={bars} />}

      {signal && (
        <View
          style={[
            styles.signalCard,
            signal.action === 'buy' ? styles.signalBuy : styles.signalSell,
          ]}>
          <Text style={styles.signalTitle}>{signal.action.toUpperCase()}</Text>
          <Text style={styles.signalBody}>{signal.reason}</Text>
        </View>
      )}

      <View style={styles.tradeCard}>
        <Text style={styles.tradeTitle}>Paper Trade</Text>
        <Text style={styles.tradeMeta}>Held: {position.quantity} shares</Text>
        <Text style={styles.tradeMeta}>Max buy: {maxBuy} shares</Text>

        <View style={styles.quantityRow}>
          <Pressable style={styles.stepper} onPress={() => setQuantity((q) => Math.max(1, q - 1))}>
            <Text style={styles.stepperText}>-</Text>
          </Pressable>
          <Text style={styles.quantity}>{quantity}</Text>
          <Pressable style={styles.stepper} onPress={() => setQuantity((q) => q + 1)}>
            <Text style={styles.stepperText}>+</Text>
          </Pressable>
        </View>

        <View style={styles.buttonRow}>
          <Pressable style={[styles.button, styles.buy]} onPress={() => buy(normalized, quantity)}>
            <Text style={styles.buttonText}>Buy</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.sell]} onPress={() => sell(normalized, quantity)}>
            <Text style={styles.buttonText}>Sell</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.sellAll]} onPress={() => sellAll(normalized)}>
            <Text style={styles.buttonTextDark}>Sell All</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.remove}
          onPress={() => removeSymbol(normalized)}>
          <Text style={styles.removeText}>Remove from watchlist</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 16, gap: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  price: { fontSize: 36, fontWeight: '800' },
  change: { fontSize: 16, marginTop: 4 },
  positive: { color: '#16A34A' },
  negative: { color: '#DC2626' },
  rangeRow: { flexDirection: 'row', gap: 8 },
  rangeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
  },
  rangeChipActive: { backgroundColor: '#2563EB' },
  rangeText: { color: '#374151', fontWeight: '600' },
  rangeTextActive: { color: '#FFFFFF' },
  signalCard: { borderRadius: 12, padding: 12 },
  signalBuy: { backgroundColor: '#DCFCE7' },
  signalSell: { backgroundColor: '#FEE2E2' },
  signalTitle: { fontWeight: '800', marginBottom: 4 },
  signalBody: { color: '#374151' },
  tradeCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  tradeTitle: { fontSize: 18, fontWeight: '700' },
  tradeMeta: { color: '#6B7280' },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 8,
  },
  stepper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: { fontSize: 22, fontWeight: '700' },
  quantity: { fontSize: 24, fontWeight: '700', minWidth: 40, textAlign: 'center' },
  buttonRow: { flexDirection: 'row', gap: 8 },
  button: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buy: { backgroundColor: '#16A34A' },
  sell: { backgroundColor: '#DC2626' },
  sellAll: { backgroundColor: '#E5E7EB' },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
  buttonTextDark: { color: '#111827', fontWeight: '700' },
  remove: { marginTop: 8, alignItems: 'center' },
  removeText: { color: '#DC2626' },
});
