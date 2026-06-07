import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import {useNavigation, useRoute} from '@react-navigation/native';
import ChartContainer from '../../components/chart/ChartContainer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getStockQuote} from '../../services/api';

export default function StockDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const {symbol, name} = route.params;
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [currentPrice,setCurrentPrice]=useState(null)

  useEffect(() => {
    loadStockData();
    checkWatchlist();
  }, []);

  const checkWatchlist = async () => {
    try {
      const saved = await AsyncStorage.getItem('watchlist');
      if (saved) {
        const list = JSON.parse(saved);
        const found = list.find((item) => item.symbol === symbol);
        setIsInWatchlist(!!found);
      }
    } catch (error) {
      console.error('Error checking watchlist:', error);
    }
  };

  const addToWatchlist = async () => {
    try {
      const saved = await AsyncStorage.getItem('watchlist');
      let list = saved ? JSON.parse(saved) : [];
      const exists = list.find((item) => item.symbol === symbol);
      if (exists) {
        Alert.alert('Already Added', `${symbol} is already in your watchlist`);
        return;
      }

      list.push({
        symbol: symbol,
        name: name || symbol,
        price: quote ? `$${quote.currentPrice?.toFixed(2)}` : '',
        change: quote ? `${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent?.toFixed(2)}%` : '',
        changePositive: quote ? quote.changePercent >= 0 : true,
      });

      await AsyncStorage.setItem('watchlist', JSON.stringify(list));
      setIsInWatchlist(true);
      Alert.alert('Added!', `${symbol} added to your watchlist`);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const removeFromWatchlist = async () => {
    try {
      const saved = await AsyncStorage.getItem('watchlist');
      let list = saved ? JSON.parse(saved) : [];

      list = list.filter((item) => item.symbol !== symbol);

      await AsyncStorage.setItem('watchlist', JSON.stringify(list));
      setIsInWatchlist(false);
      Alert.alert('Removed', `${symbol} removed from your watchlist`);
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  const loadStockData = async () => {
    setLoading(true);
    try {
      const quoteData = await getStockQuote(symbol);
      setQuote(quoteData);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#4285F4" />
        <Text style={styles.loadingText}>Loading {symbol}...</Text>
      </View>
    );
  }

  const isPositive = quote && quote.changePercent >= 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{symbol}</Text>
        <TouchableOpacity
          onPress={isInWatchlist ? removeFromWatchlist : addToWatchlist}>
          <Ionicons
            name={isInWatchlist ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={isInWatchlist ? '#4285F4' : 'white'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {quote && (
          <View style={styles.section}>
            <Text style={styles.price}>
              {currentPrice != null ? `$${Number(currentPrice).toFixed(2)}` : <View
                style={{
                  width: 100,
                  height: 32,
                  backgroundColor: '#2A2A2A',
                  borderRadius: 6,
                  
                }}
              />}
            </Text>
            <View style={styles.changeRow}>
              <Ionicons
                name={isPositive ? 'caret-up' : 'caret-down'}
                size={14}
                color={isPositive ? '#00C853' : '#FF1744'}
              />
              <Text
                style={[
                  styles.changeText,
                  {color: isPositive ? '#00C853' : '#FF1744'},
                ]}>
                ${Math.abs(quote.change || 0).toFixed(2)} (
                {Math.abs(quote.changePercent || 0).toFixed(2)}%)
              </Text>
              <Text style={styles.todayText}>Today</Text>
            </View>
          </View>
        )}

        <ChartContainer symbol={symbol} setCurrentPrice={setCurrentPrice} currentPrice={currentPrice}/>

        <TouchableOpacity
          style={[
            styles.watchlistBtn,
            isInWatchlist && styles.watchlistBtnActive,
          ]}
          onPress={isInWatchlist ? removeFromWatchlist : addToWatchlist}>
          <Ionicons
            name={isInWatchlist ? 'checkmark-circle' : 'add-circle-outline'}
            size={20}
            color="white"
          />
          <Text style={styles.watchlistBtnText}>
            {isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
          </Text>
        </TouchableOpacity>

        {quote && (
          <View style={styles.statsBox}>
            <Text style={styles.sectionTitle}>Market Stats</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Open</Text>
                <Text style={styles.statValue}>
                  ${quote.openPrice?.toFixed(2)}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>High</Text>
                <Text style={styles.statValue}>
                  ${quote.highPrice?.toFixed(2)}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Low</Text>
                <Text style={styles.statValue}>
                  ${quote.lowPrice?.toFixed(2)}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Prev Close</Text>
                <Text style={styles.statValue}>
                  ${quote.previousClose?.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.buyBtn}
            onPress={() =>
              navigation.navigate('Trade', {
                symbol,
                name:  name || symbol.replace('USDT', ''),
                price: currentPrice || quote?.currentPrice || 0,
                type: 'BUY',
              })
            }>
            <Text style={styles.btnText}>Buy {name}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sellBtn}
            onPress={() =>
              navigation.navigate('Trade', {
                symbol,
                name:  name || symbol.replace('USDT', ''),
                price: currentPrice || quote?.currentPrice || 0,
                type: 'SELL',
              })
            }>
            <Text style={styles.btnText}>Sell {name}</Text>
          </TouchableOpacity>
        </View>

        <View style={{height: 40}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },
  loadingText: {
    color: '#888',
    fontSize: 14,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },

  section: {
    marginTop: 15,
  },
  companyName: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
  },
  industry: {
    color: '#888',
    fontSize: 13,
    marginTop: 4,
  },

  price: {
    color: 'white',
    fontSize: 28,
    fontWeight: '700',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  todayText: {
    color: '#888',
    fontSize: 12,
    marginLeft: 8,
  },

  watchlistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    backgroundColor: '#1a1a1a',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  watchlistBtnActive: {
    backgroundColor: '#1a3a1a',
    borderColor: '#00C853',
  },
  watchlistBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },

  statsBox: {
    marginTop: 25,
    backgroundColor: '#141414',
    borderRadius: 15,
    padding: 20,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  statItem: {
    width: '45%',
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
  },
  statValue: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },

  aboutText: {
    color: '#ccc',
    fontSize: 13,
    lineHeight: 22,
  },
  aboutLabel: {
    color: '#888',
    fontWeight: '600',
  },

  buttons: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 25,
  },
  buyBtn: {
    flex: 1,
    backgroundColor: '#00C853',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  sellBtn: {
    flex: 1,
    backgroundColor: '#FF1744',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});
