import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import {useFocusEffect} from '@react-navigation/native';
import {
  getTestnetBalance,
  getTestnetHoldings,
  getTestnetOrderHistory,
  getLivePrice,
  resetTestnetWallet,
} from '../../services/binanceTestnet';

export default function WalletScreen() {
  const [balance, setBalance] = useState(0);
  const [holdings, setHoldings] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('holdings');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const loadData = async () => {
    try {
      const bal = await getTestnetBalance();
      const hold = await getTestnetHoldings();
      const trans = await getTestnetOrderHistory();
      setBalance(bal);
      setTransactions(trans);
      const holdingKeys = Object.keys(hold);
      if (holdingKeys.length > 0) {
        const updatedHoldings = {...hold};
        for (const symbol of holdingKeys) {
          try {
            const price = await getLivePrice(symbol);
            if (price > 0) {
              updatedHoldings[symbol] = {...updatedHoldings[symbol], livePrice: price};
            }
          } catch (e) {
            console.log('Error:', error);
            setBalance(0);
            setHoldings({});
            setTransactions([]);
          }
        }
        setHoldings(updatedHoldings);
      } else {
        setHoldings(hold);
      }
    } catch (error) {
      console.log('Error loading wallet data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };



  const holdingsValue = Object.values(holdings).reduce((total, h) => {
    const price = h.livePrice || h.avgPrice || 0;
    return total + (h.quantity || 0) * price;
  }, 0);
  const totalPortfolio = balance + holdingsValue;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
      
        <Text style={styles.headerTitle}>Wallet</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4285F4" />
        }>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Portfolio</Text>
          <Text style={styles.balanceValue}>${totalPortfolio.toFixed(2)}</Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Available Cash</Text>
              <Text style={styles.balanceItemValue}>${balance.toFixed(2)}</Text>
            </View>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Holdings Value</Text>
              <Text style={styles.balanceItemValue}>${holdingsValue.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'holdings' && styles.tabActive]}
            onPress={() => setActiveTab('holdings')}>
            <Text style={[styles.tabText, activeTab === 'holdings' && styles.tabTextActive]}>
              Holdings
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'history' && styles.tabActive]}
            onPress={() => setActiveTab('history')}>
            <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
              History
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'holdings' && (
          <View style={styles.section}>
            {Object.keys(holdings).length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="wallet-outline" size={40} color="#444" />
                <Text style={styles.emptyText}>No holdings yet</Text>
                <Text style={styles.emptySubtext}>Buy some coins to see them here</Text>
              </View>
            ) : (
              Object.entries(holdings).map(([symbol, data]) => {
                const qty = data.quantity || 0;
                const avgPrice = data.avgPrice || 0;
                const currentPrice = data.livePrice || avgPrice;
                const currentValue = qty * currentPrice;
                const investedValue = qty * avgPrice;
                const pnl = currentValue - investedValue;
                const pnlPercent = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
                const isProfit = pnl >= 0;

                return (
                  <View key={symbol} style={styles.holdingCard}>
                    <View style={styles.holdingLeft}>
                      <Text style={styles.holdingSymbol}>
                        {data.asset || symbol.replace('USDT', '')}
                      </Text>
                      <Text style={styles.holdingQty}>
                        {qty.toFixed(6)} coins
                      </Text>
                      <Text style={styles.holdingAvg}>
                        Avg: ${avgPrice.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.holdingRight}>
                      <Text style={styles.holdingValue}>
                        ${currentValue.toFixed(2)}
                      </Text>
                      {data.livePrice ? (
                        <>
                          <Text style={[styles.holdingPnl, {color: isProfit ? '#00C853' : '#FF1744'}]}>
                            {isProfit ? '+' : ''}{pnl.toFixed(2)} USD
                          </Text>
                          <Text style={[styles.holdingPnlPercent, {color: isProfit ? '#00C853' : '#FF1744'}]}>
                            {isProfit ? '+' : ''}{pnlPercent.toFixed(2)}%
                          </Text>
                        </>
                      ) : (
                        <Text style={styles.holdingNoPrice}>Price unavailable</Text>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View style={styles.section}>
            {transactions.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="receipt-outline" size={40} color="#444" />
                <Text style={styles.emptyText}>No transactions yet</Text>
                <Text style={styles.emptySubtext}>Your buy/sell history will appear here</Text>
              </View>
            ) : (
              transactions.slice(0, 50).map((tx, index) => {
                const txQty = parseFloat(tx.executedQty) || 0;
                const txPrice = parseFloat(tx.price) || 0;
                const txTotal = txQty * txPrice; 

                return (
                  <View key={tx.id || index} style={styles.txCard}>
                    <View style={styles.txLeft}>
                      <View
                        style={[
                          styles.txIcon,
                          {backgroundColor: tx.side === 'BUY' ? '#0a3a0a' : '#3a0a0a'},
                        ]}>
                        <Ionicons
                          name={tx.side === 'BUY' ? 'arrow-down' : 'arrow-up'}
                          size={16}
                          color={tx.side === 'BUY' ? '#00C853' : '#FF1744'}
                        />
                      </View>
                      <View>
                        <Text style={styles.txType}>
                          {tx.side} {tx.symbol.replace('USDT', '')}
                        </Text>
                        <Text style={styles.txDate}>
                          {new Date(tx.time).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.txRight}>
                      <Text
                        style={[
                          styles.txAmount,
                          {color: tx.side === 'BUY' ? '#FF1744' : '#00C853'},
                        ]}>
                        {tx.side === 'BUY' ? '-' : '+'}${txTotal.toFixed(2)}
                      </Text>
                      <Text style={styles.txQty}>
                        {txQty.toFixed(6)} @ ${txPrice.toFixed(2)}
                      </Text>
                      <Text style={[styles.txStatus, {color: '#00C853'}]}>
                        {tx.status === 'FILLED' ? 'FILLED' : 'EXECUTED'}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap:10
  },
  headerTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: '700',
  },
  testnetBadge: {
    backgroundColor: 'rgba(255,160,0,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  testnetBadgeText: {
    color: '#FFA000',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  balanceCard: {
    backgroundColor: '#141414',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  balanceLabel: {
    color: '#888',
    fontSize: 13,
  },
  balanceValue: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    marginTop: 5,
    marginBottom: 15,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  balanceItem: {},
  balanceItemLabel: {
    color: '#666',
    fontSize: 11,
  },
  balanceItemValue: {
    color: '#ccc',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 3,
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: 15,
    backgroundColor: '#141414',
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#4285F4',
  },
  tabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  section: {},
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    marginTop: 10,
  },
  emptySubtext: {
    color: '#444',
    fontSize: 12,
    marginTop: 5,
  },
  holdingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#141414',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  holdingLeft: {},
  holdingSymbol: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  holdingQty: {
    color: '#888',
    fontSize: 12,
    marginTop: 3,
  },
  holdingAvg: {
    color: '#666',
    fontSize: 11,
    marginTop: 2,
  },
  holdingRight: {
    alignItems: 'flex-end',
  },
  holdingValue: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  holdingPnl: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  holdingPnlPercent: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 1,
  },
  holdingNoPrice: {
    color: '#666',
    fontSize: 10,
    marginTop: 3,
  },
  txCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#141414',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  txIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txType: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  txDate: {
    color: '#666',
    fontSize: 11,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  txQty: {
    color: '#888',
    fontSize: 10,
    marginTop: 2,
  },
  txStatus: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
  },
});
