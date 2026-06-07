import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PortfolioCard from '../../components/PortfolioCard';
import {
  getMarketNews,
  getTrendingStocks,
  getTopMarket,
  searchStocks,
} from '../../services/api';
import { CryptoIcon } from '@vnaidin/react-native-cryptocurrency-icons';

const TABS = ['Trending', 'News', 'Top Market'];

export default function HomeScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('Trending');
  const [activeCardIndex, setActiveCardIndex] = useState(0); 
  const [trending, setTrending] = useState([]);
  const [topMarket, setTopMarket] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [newsData, trendingData, topMarketData] = await Promise.all([
        getMarketNews(),
        getTrendingStocks(),
        getTopMarket(),
      ]);
      setNews(newsData);
      setTrending(trendingData);
      setTopMarket(topMarketData);
    } catch (error) {
      console.error('fetchAllData error:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadWatchlist = async () => {
    try {
      const saved = await AsyncStorage.getItem('watchlist');
      setWatchlist(saved ? JSON.parse(saved) : []);
    } catch (error) {
      console.error('loadWatchlist error:', error);
      setWatchlist([]);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWatchlist();
    }, []),
  );

  const handleSearch = async text => {
    setSearchText(text);
    if (text.length === 0) {
      setShowSearch(false);
      setSearchResults([]);
      return;
    }
    if (text.length < 2) return;
    setShowSearch(true);
    setIsSearching(true);
    try {
      const results = await searchStocks(text);
      setSearchResults(results);
    } catch (error) {
      console.error('handleSearch error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchText('');
    setShowSearch(false);
    setSearchResults([]);
  };

  // Stock Detail Navigation
  const goToStockDetail = (symbol, name) => {
    clearSearch();
    navigation.navigate('StockDetail', { symbol, name });
  };

  const getActiveTabData = () => {
    if (activeTab === 'Trending') return trending;
    if (activeTab === 'News') return news;
    if (activeTab === 'Top Market') return topMarket;
    return [];
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar} />
          <View>
            <Text style={styles.name}>John Wekitem</Text>
            <Text style={styles.subtitle}>Have a good day</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Ionicons name="notifications-outline" color="white" size={24} />
          <Ionicons name="reorder-three-outline" color="white" size={24} />
        </View>
      </View>

      {/* ── Search bar ── */}
      <View style={styles.searchBox}>
        <Ionicons
          name="search-outline"
          size={20}
          color="#4285F4"
          style={styles.searchIcon}
        />
        <TextInput
          placeholder="Search stocks..."
          placeholderTextColor="#888"
          style={styles.searchInput}
          value={searchText}
          onChangeText={handleSearch}
        />
        {searchText.length > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={clearSearch}>
            <Ionicons name="close-circle" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      {showSearch ? (
        <SearchResults
          isSearching={isSearching}
          results={searchResults}
          onPressItem={goToStockDetail}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Watchlist</Text>
          <WatchlistSection
            watchlist={watchlist}
            activeIndex={activeCardIndex}
            onScroll={setActiveCardIndex}
            onPressItem={goToStockDetail}
          />

          <TabBar tabs={TABS} activeTab={activeTab} onPress={setActiveTab} />

          <View style={styles.titleRow}>
            <Text style={styles.tabLabel}>{activeTab}</Text>
            <TouchableOpacity onPress={fetchAllData}>
              <Ionicons name="refresh-outline" size={20} color="#4285F4" />
            </TouchableOpacity>
          </View>

          {/* Tab content  */}
          <View style={styles.listBox}>
            {loading ? (
              <LoadingState />
            ) : getActiveTabData().length === 0 ? (
              <EmptyState onRetry={fetchAllData} />
            ) : activeTab === 'News' ? (
              getActiveTabData().map(item => (
                <NewsRow
                  key={item.id}
                  item={item}
                  onPress={() =>
                    navigation.navigate('NewsDetail', { news: item })
                  }
                />
              ))
            ) : (
              /* Stocks list (Trending or Top Market) */
              getActiveTabData().map((item, index) => (
                <StockRow
                  key={item.id}
                  item={item}
                  index={index}
                  onPress={() => goToStockDetail(item.symbol, item.name)}
                />
              ))
            )}
          </View>

          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </View>
  );
}

// Search results 
function SearchResults({ isSearching, results, onPressItem }) {
  return (
    <View style={styles.searchResultsContainer}>
      {isSearching ? (
        <View style={styles.searchCenterIndicator}>
          <ActivityIndicator size="large" color="#4285F4" />
          <Text style={styles.grayText}>Searching...</Text>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.searchCenterIndicator}>
          <Ionicons name="search-outline" size={40} color="#666" />
          <Text style={styles.grayText}>No results found</Text>
        </View>
      ) : (
        <ScrollView style={styles.searchResults} showsVerticalScrollIndicator={false}>
          {results.map(item => (
            <TouchableOpacity
              key={item.id}
              style={styles.searchItem}
              onPress={() => onPressItem(item.symbol, item.name)}
            >
              <CryptoIcon symbol={item.name.toLowerCase()} size={40} />

              <Text style={styles.searchSymbol} numberOfLines={1}>
                {item.symbol}
              </Text>
              <Text style={styles.searchName}>{item.name}</Text>
              <Text
                style={{
                  color: item.changePositive ? '#00C853' : '#FF1744',
                }}
              >
                {item.change}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

// Watchlist
function WatchlistSection({ watchlist, activeIndex, onScroll, onPressItem }) {
  if (watchlist.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>No stocks in watchlist</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 15 }}
        onScroll={e => {
          const index = Math.round(e.nativeEvent.contentOffset.x / 140);
          onScroll(index);
        }}
        scrollEventThrottle={16}
      >
        {watchlist.map((item, index) => (
          <TouchableOpacity
            key={item.symbol}
            onPress={() => onPressItem(item.symbol, item.name)}
          >
            <PortfolioCard
              item={{
                symbol: item.symbol,
                name: item.name,
                price: item.price || '',
                change: item.change || '',
                changePositive: item.changePositive !== false,
              }}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {watchlist.length > 2 && (
        <View style={styles.dotsRow}>
          {watchlist.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, activeIndex === index && styles.activeDot]}
            />
          ))}
        </View>
      )}
    </>
  );
}

function TabBar({ tabs, activeTab, onPress }) {
  return (
    <View style={styles.tabRow}>
      {tabs.map(tab => (
        <Pressable
          key={tab}
          onPress={() => onPress(tab)}
          style={[styles.tab, activeTab === tab && styles.activeTab]}
        >
          <Text
            style={[styles.tabText, activeTab === tab && styles.activeTabText]}
          >
            {tab}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function StockRow({ item, index, onPress }) {
  return (
    <TouchableOpacity style={styles.stockItem} onPress={onPress}>
      <View style={styles.stockLeft}>
        <View style={[styles.stockLogo]}>
          <CryptoIcon symbol={item.name.toLowerCase()} size={40} />
        </View>
        <View>
          <Text style={styles.stockSymbol}>{item.symbol}</Text>
          <Text style={styles.stockName}>{item.name}</Text>
        </View>
      </View>

      <Ionicons
        name={item.changePositive ? 'trending-up' : 'trending-down'}
        size={24}
        color={item.changePositive ? '#00C853' : '#FF1744'}
      />
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.stockPrice}>{item.price}</Text>
        <Text
          style={{
            color: item.changePositive ? '#00C853' : '#FF1744',
            fontSize: 11,
          }}
        >
          {item.change}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function NewsRow({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.newsItem} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.newsTitle} numberOfLines={2}>
          {item.headline}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Text style={{ color: '#4285F4', fontSize: 11 }}>{item.source}</Text>
          <Text style={{ color: 'gray', fontSize: 11 }}>{item.datetime}</Text>
        </View>
      </View>
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.newsImg} />
      ) : null}
    </TouchableOpacity>
  );
}

function LoadingState() {
  return (
    <View style={styles.centerPad}>
      <ActivityIndicator size="large" color="#4285F4" />
      <Text style={styles.grayText}>Loading...</Text>
    </View>
  );
}

// Empty state
function EmptyState({ onRetry }) {
  return (
    <View style={styles.centerPad}>
      <Ionicons name="alert-circle-outline" size={40} color="#666" />
      <Text style={styles.grayText}>No data available</Text>
      <TouchableOpacity onPress={onRetry}>
        <Text style={{ color: '#4285F4', marginTop: 5 }}>Tap to retry</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 15,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
  },

  headerRight: {
    flexDirection: 'row',
    gap: 10,
  },
  avatar: {
    height: 48,
    width: 48,
    backgroundColor: '#4285F4',
    borderRadius: 25,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 13,
    color: 'white',
  },

  subtitle: {
    color: 'gray',
    fontSize: 11,
  },

  searchBox: {
    position: 'relative',
    marginBottom: 12,
  },

  searchInput: {
    backgroundColor: '#141414',
    color: 'white',
    paddingVertical: 12,
    paddingHorizontal: 48,
    borderRadius: 999,
  },
  searchIcon: {
    position: 'absolute',
    left: 15,
    top: 14,
    zIndex: 1,
  },
  clearBtn: {
    position: 'absolute',
    right: 15,
    top: 14,
  },

  searchResultsContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
  },
  searchCenterIndicator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  searchResults: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
  },
  searchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
    gap: 12,
  },
  searchSymbol: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
    width: 70,
  },
  searchName: {
    color: '#aaa',
    fontSize: 12,
    flex: 1,
  },

  sectionTitle: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 10,
  },

  emptyBox: {
    backgroundColor: '#141414',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 6,
    marginBottom: 15,
  },
  emptyText: {
    color: '#aaa',
    fontSize: 13,

    fontWeight: '600',
  },

  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    marginBottom: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#444',
  },
  activeDot: {
    width: 20,
    backgroundColor: '#4285F4',
  },

  tabRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#151515',
    borderRadius: 50,
    marginTop: 15,
    marginBottom: 12,
    alignSelf: 'center',
    padding: 3,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 30,
  },
  activeTab: {
    backgroundColor: '#252525',
  },
  tabText: {
    color: '#A1A1AA',
    fontSize: 11,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFF',
  },

  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tabLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },

  listBox: {
    backgroundColor: '#141414',
    borderRadius: 15,
    minHeight: 200,
    paddingBottom: 10,
  },

  centerPad: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
    gap: 10,
    flex:1
  },
  grayText: {
    color: '#888',
    fontSize: 13,
  },

  stockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  stockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stockLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stockLogoText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  stockSymbol: { color: 'white', fontWeight: '600', fontSize: 12 },
  stockName: { color: 'gray', fontSize: 11, maxWidth: 70 },
  stockPrice: { color: 'white', fontSize: 13, fontWeight: '600' },

  newsItem: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  newsTitle: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  newsImg: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
});
