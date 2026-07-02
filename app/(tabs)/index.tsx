import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { QuoteRow } from '@/components/QuoteRow';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useApp } from '@/src/context/AppProvider';

export default function WatchlistScreen() {
  const {
    watchlist,
    quotes,
    isLoading,
    errorMessage,
    refreshQuotes,
    addSymbol,
    removeSymbol,
    clearError,
  } = useApp();
  const [newSymbol, setNewSymbol] = useState('');
  const colorScheme = useColorScheme() ?? 'light';

  const onAdd = async () => {
    const added = await addSymbol(newSymbol);
    if (added) setNewSymbol('');
  };

  useEffect(() => {
    if (errorMessage) {
      Alert.alert('Something went wrong', errorMessage, [{ text: 'OK', onPress: clearError }]);
    }
  }, [errorMessage, clearError]);

  return (
    <View style={styles.container}>
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, { color: Colors[colorScheme].text, borderColor: '#D1D5DB' }]}
          placeholder="Add symbol (e.g. AAPL)"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="characters"
          autoCorrect={false}
          value={newSymbol}
          onChangeText={setNewSymbol}
          onSubmitEditing={onAdd}
        />
        <Pressable style={styles.addButton} onPress={onAdd}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={watchlist}
        keyExtractor={(item) => item}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refreshQuotes} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <SymbolView name={{ ios: 'chart.line.uptrend.xyaxis', android: 'show_chart', web: 'show_chart' }} size={42} />
            <Text style={styles.emptyTitle}>No symbols yet</Text>
            <Text style={styles.emptyBody}>Add a ticker to start tracking prices.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const quote = quotes[item];
          if (!quote) {
            return (
              <View style={styles.loadingRow}>
                <Text style={styles.symbol}>{item}</Text>
                <ActivityIndicator />
              </View>
            );
          }
          return (
            <Pressable onLongPress={() => removeSymbol(item)}>
              <QuoteRow quote={quote} />
            </Pressable>
          );
        }}
        onRefresh={refreshQuotes}
        refreshing={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  loadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  symbol: {
    fontSize: 17,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    marginTop: 80,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  emptyBody: {
    color: '#6B7280',
    textAlign: 'center',
  },
});
