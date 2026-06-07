import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import {useNavigation, useRoute} from '@react-navigation/native';
import {
  buyOnTestnet,
  sellOnTestnet,
  getTestnetBalance,
  getTestnetHoldings,
} from '../../services/binanceTestnet';

export default function TradeScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const {symbol, name, price: initialPrice, type} = route.params;
  const [quantity, setQuantity] = useState('');
  const [balance, setBalance] = useState(0);
  const [holding, setHolding] = useState(0);
  const [loading, setLoading] = useState(false);
  const [livePrice, setLivePrice] = useState(initialPrice);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const wsRef = useRef(null);

  const isBuy = type === 'BUY';
  const totalCost = quantity ? parseFloat(quantity) * livePrice : 0;

  useEffect(() => {
    loadWalletData();
    connectWebSocket();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const connectWebSocket = () => {
    const wsSymbol = symbol.toLowerCase();
    const wsUrl = `wss://stream.binance.com:9443/ws/${wsSymbol}@trade`;
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('Trade WS connected');
      setConnectionStatus('live');
    };
    
    ws.onmessage = event => {
      const data = JSON.parse(event.data);
      const newPrice = parseFloat(data.p);
      setLivePrice(newPrice);
    };

    ws.onerror = error => {
      console.log('Trade WS error:', error);
      setConnectionStatus('error');
    };
    
    ws.onclose = () => {
      setConnectionStatus('disconnected');
    };
    
    wsRef.current = ws;
  };

  const loadWalletData = async () => {
    try {
      const bal = await getTestnetBalance();
      setBalance(bal);

      const holdings = await getTestnetHoldings();
      if (holdings[symbol]) {
        setHolding(holdings[symbol].quantity);
      }
    } catch (error) {
      console.log('Error loading wallet data:', error);
      // Fallback to 0 if testnet is unreachable
      setBalance(0);
      setHolding(0);
    }
  };

  const setPercentage = (percent) => {
    if (isBuy) {
      const maxQty = (balance * percent) / 100 / livePrice;
      setQuantity(maxQty.toFixed(6));
    } else {
      const qty = (holding * percent) / 100;
      setQuantity(qty.toFixed(6));
    }
  };

  const handleTrade = async () => {
    const qty = parseFloat(quantity);

    if (!qty || qty <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    if (isBuy && qty * livePrice > balance) {
      Alert.alert('Error', 'Insufficient USDT balance on testnet');
      return;
    }

    if (!isBuy && qty > holding) {
      Alert.alert('Error', `You only have ${holding.toFixed(6)} available`);
      return;
    }

    setLoading(true);

    let result;
    if (isBuy) {
      result = await buyOnTestnet(symbol, qty, livePrice);
    } else {
      result = await sellOnTestnet(symbol, qty, livePrice);
    }

    setLoading(false);

    if (result.success) {
      Alert.alert('Order Executed!', result.message, [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } else {
      Alert.alert('Failed', result.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, {color: isBuy ? '#00C853' : '#FF1744'}]}>
          {isBuy ? 'Buy' : 'Sell'} {name || symbol.replace('USDT', '')}
        </Text>
        <View style={{width: 28}} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.priceBox}>
          <View style={styles.liveIndicator}>
            <View style={[styles.liveDot, {
              backgroundColor: connectionStatus === 'live' ? '#00C853' : 
                connectionStatus === 'error' ? '#FF1744' : '#FFA000'
            }]} />
            <Text style={styles.liveLabel}>
              {connectionStatus === 'live' ? 'LIVE' : 
               connectionStatus === 'error' ? 'ERROR' : 'CONNECTING'}
            </Text>
          </View>
          <Text style={styles.priceValue}>${livePrice.toFixed(2)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>
            {isBuy ? 'Available USDT (Testnet)' : 'Available to Sell'}
          </Text>
          <Text style={styles.infoValue}>
            {isBuy ? `$${balance.toFixed(2)}` : `${holding.toFixed(6)} ${symbol.replace('USDT', '')}`}
          </Text>
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>Quantity</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor="#555"
            keyboardType="decimal-pad"
            value={quantity}
            onChangeText={setQuantity}
          />
          <Text style={styles.inputCoin}>{symbol.replace('USDT', '')}</Text>
        </View>

        <View style={styles.percentRow}>
          {[25, 50, 75, 100].map(p => (
            <TouchableOpacity
              key={p}
              style={styles.percentBtn}
              onPress={() => setPercentage(p)}>
              <Text style={styles.percentText}>{p}%</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>
            {isBuy ? 'Total Cost' : 'Total Earning'}
          </Text>
          <Text style={styles.totalValue}>${totalCost.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.confirmBtn,
            {backgroundColor: isBuy ? '#00C853' : '#FF1744'},
            loading && {opacity: 0.6},
          ]}
          onPress={handleTrade}
          disabled={loading}>
          <Text style={styles.confirmText}>
            {loading
              ? 'Processing...'
              : `Confirm ${isBuy ? 'Buy' : 'Sell'}`}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  priceBox: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  liveLabel: {
    color: '#888',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },
  priceValue: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    marginTop: 5,
  },
  testnetBadge: {
    color: '#FFA000',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 8,
    backgroundColor: 'rgba(255,160,0,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
    letterSpacing: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#141414',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  infoLabel: {
    color: '#888',
    fontSize: 13,
  },
  infoValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  inputBox: {
    backgroundColor: '#141414',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  inputLabel: {
    color: '#888',
    fontSize: 13,
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  inputCoin: {
    color: '#4285F4',
    fontSize: 14,
    fontWeight: '600',
  },
  percentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  percentBtn: {
    backgroundColor: '#1f1f1f',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  percentText: {
    color: '#aaa',
    fontSize: 13,
    fontWeight: '600',
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#141414',
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
  },
  totalLabel: {
    color: '#888',
    fontSize: 14,
  },
  totalValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  confirmBtn: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  disclaimer: {
    color: '#555',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 30,
    lineHeight: 18,
  },
});
