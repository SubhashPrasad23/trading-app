import axios from 'axios';
import {BINANCE_BASE_URL, FINNHUB_BASE_URL, FINNHUB_API_KEY} from '@env';


// Helper: Format raw ticker data into clean readable format
const formatTicker = ticker => ({
  id: ticker.symbol,
  symbol: ticker.symbol,
  name: ticker.symbol.replace('USDT', ''),
  price: `$${parseFloat(ticker.lastPrice).toFixed(2)}`,
  change: `${parseFloat(ticker.priceChangePercent) >= 0 ? '+' : ''}${parseFloat(ticker.priceChangePercent).toFixed(2)}%`,
  changePositive: parseFloat(ticker.priceChangePercent) >= 0,
});

// TRENDING  
export const getTrendingStocks = async () => {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/ticker/24hr`);
    const usdtPairs = response.data.filter(t => t.symbol.endsWith('USDT'));
    return usdtPairs.slice(0, 20).map(formatTicker);
  } catch (error) {
    console.error('Error fetching trending:', error.message);
    return [];
  }
};

// TOP MARKET
export const getTopMarket = async () => {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/ticker/24hr`);
    const usdtPairs = response.data.filter(t => t.symbol.endsWith('USDT'));
    return usdtPairs.slice(0, 20).map(formatTicker);
  } catch (error) {
    console.error('Error fetching top market:', error.message);
    return [];
  }
};

// SEARCH 
export const searchStocks = async query => {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/ticker/24hr`);
    const q = query.toUpperCase();
    const filtered = response.data.filter(
      t => t.symbol.endsWith('USDT') && t.symbol.includes(q),
    );
    return filtered.slice(0, 20).map(formatTicker);
  } catch (error) {
    console.error('Search error:', error.message);
    return [];
  }
};

export const getStockQuote = async symbol => {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/ticker/24hr`, {
      params: {symbol},
    });
    const data = response.data;
    return {
      currentPrice: parseFloat(data.lastPrice),
      change: parseFloat(data.priceChange),
      changePercent: parseFloat(data.priceChangePercent),
      highPrice: parseFloat(data.highPrice),
      lowPrice: parseFloat(data.lowPrice),
      openPrice: parseFloat(data.openPrice),
      previousClose: parseFloat(data.prevClosePrice),
      volume: parseFloat(data.volume),
    };
  } catch (error) {
    console.error('Error fetching quote:', error.message);
    return null;
  }
};

export const getChartData = async (symbol, interval, limit) => {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/klines`, {
      params: {symbol, interval, limit},
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching chart data:', error.message);
    return [];
  }
};


// News
export const getMarketNews = async () => {
  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/news`, {
      params: {
        category: 'general',
        token: FINNHUB_API_KEY,
      },
    });
    return response.data.slice(0, 10).map(item => ({
      id: item.id.toString(),
      headline: item.headline,
      summary: item.summary,
      image: item.image,
      source: item.source,
      url: item.url,
      datetime: new Date().toLocaleDateString(),
    }));
  } catch (error) {
    console.error('Error fetching news:', error.message);
    return [];
  }
};
