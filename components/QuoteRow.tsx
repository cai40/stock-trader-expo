import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Quote } from '@/src/types';

type Props = {
  quote: Quote;
};

export function QuoteRow({ quote }: Props) {
  const positive = quote.change >= 0;

  return (
    <Link href={`/symbol/${quote.symbol}`} asChild>
      <Pressable style={styles.row}>
        <View>
          <Text style={styles.symbol}>{quote.symbol}</Text>
          <Text style={styles.price}>${quote.price.toFixed(2)}</Text>
        </View>
        <View style={styles.right}>
          <Text style={[styles.change, positive ? styles.positive : styles.negative]}>
            {positive ? '+' : ''}
            {quote.change.toFixed(2)}
          </Text>
          <Text style={[styles.percent, positive ? styles.positive : styles.negative]}>
            {positive ? '+' : ''}
            {quote.changePercent.toFixed(2)}%
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D1D5DB',
  },
  symbol: {
    fontSize: 17,
    fontWeight: '600',
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 4,
  },
  right: {
    alignItems: 'flex-end',
  },
  change: {
    fontSize: 16,
    fontWeight: '600',
  },
  percent: {
    fontSize: 13,
    marginTop: 4,
  },
  positive: {
    color: '#16A34A',
  },
  negative: {
    color: '#DC2626',
  },
});
