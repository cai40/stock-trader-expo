import Svg, { Polyline } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';

import { PriceBar } from '@/src/types';

type Props = {
  bars: PriceBar[];
  height?: number;
  color?: string;
};

export function PriceChart({ bars, height = 180, color = '#2563EB' }: Props) {
  if (bars.length < 2) {
    return <View style={[styles.empty, { height }]} />;
  }

  const closes = bars.map((bar) => bar.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const range = max - min || 1;
  const width = 320;
  const step = width / (bars.length - 1);

  const points = closes
    .map((close, index) => {
      const x = index * step;
      const y = height - ((close - min) / range) * (height - 16) - 8;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <View style={styles.container}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Polyline points={points} fill="none" stroke={color} strokeWidth={2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  empty: {
    width: '100%',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
});
