import axios from 'axios';
import CryptoJS from 'crypto-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {BINANCE_BASE_URL, TESTNET_BASE_URL, TESTNET_API_KEY, TESTNET_SECRET_KEY} from '@env';

const KEYS = {
  BALANCE: 'testnet_balance_v2',
  HOLDINGS: 'testnet_holdings_v2',
  TRANSACTIONS: 'testnet_transactions_v2',
  DATA_VERSION: 'testnet_data_version',
};

const CURRENT_VERSION = 2;
const INITIAL_BALANCE = 10000; 

const ensureCleanData = async () => {
  try {
    const version = await AsyncStorage.getItem(KEYS.DATA_VERSION);
    if (version === null || parseInt(version) < CURRENT_VERSION) {
      await AsyncStorage.removeItem('testnet_balance');
      await AsyncStorage.removeItem('testnet_holdings');
      await AsyncStorage.removeItem('testnet_transactions');
      await AsyncStorage.removeItem(KEYS.BALANCE);
      await AsyncStorage.removeItem(KEYS.HOLDINGS);
      await AsyncStorage.removeItem(KEYS.TRANSACTIONS);
      await AsyncStorage.setItem(KEYS.DATA_VERSION, CURRENT_VERSION.toString());
      await AsyncStorage.setItem(KEYS.BALANCE, JSON.stringify(INITIAL_BALANCE));
    }
  } catch (e) {
    console.log('Version check error:', e);
  }
};

ensureCleanData();

const createSignature = queryString => {
  return CryptoJS.HmacSHA256(queryString, TESTNET_SECRET_KEY).toString(CryptoJS.enc.Hex);
};

const getSignedQueryString = (params = {}) => {
  const timestamp = Date.now();
  const allParams = {...params, timestamp};
  const queryString = Object.entries(allParams)
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
  const signature = createSignature(queryString);
  return `${queryString}&signature=${signature}`;
};

const testnetClient = axios.create({
  baseURL: TESTNET_BASE_URL,
  headers: {'X-MBX-APIKEY': TESTNET_API_KEY},
});

export const getTestnetBalance = async () => {
  try {
    await ensureCleanData();
    const balance = await AsyncStorage.getItem(KEYS.BALANCE);
    if (balance === null) {
      await AsyncStorage.setItem(KEYS.BALANCE, JSON.stringify(INITIAL_BALANCE));
      return INITIAL_BALANCE;
    }
    return JSON.parse(balance);
  } catch (error) {
    console.error('Error getting balance:', error);
    return INITIAL_BALANCE;
  }
};

export const getTestnetHoldings = async () => {
  try {
    const holdings = await AsyncStorage.getItem(KEYS.HOLDINGS);
    return holdings ? JSON.parse(holdings) : {};
  } catch (error) {
    console.error('Error getting holdings:', error);
    return {};
  }
};

export const getTestnetOrderHistory = async () => {
  try {
    const transactions = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return transactions ? JSON.parse(transactions) : [];
  } catch (error) {
    console.error('Error getting transactions:', error);
    return [];
  }
};

export const buyOnTestnet = async (symbol, quantity, livePrice) => {
  try {
    const qty = parseFloat(quantity);
    const price = parseFloat(livePrice);
    const totalCost = qty * price;

    const balance = await getTestnetBalance();
    if (totalCost > balance) {
      return {success: false, message: 'Insufficient balance!'};
    }
    if (qty <= 0) {
      return {success: false, message: 'Quantity must be greater than 0'};
    }

    try {
      const params = {symbol, side: 'BUY', type: 'MARKET', quantity: qty.toFixed(5)};
      const queryString = getSignedQueryString(params);
      await testnetClient.post(`/order?${queryString}`);
    } catch (apiError) {
      console.log('Testnet API failed:', apiError?.response?.data?.msg || apiError.message);
    }
    const newBalance = balance - totalCost;
    await AsyncStorage.setItem(KEYS.BALANCE, JSON.stringify(newBalance));
    const holdings = await getTestnetHoldings();
    if (holdings[symbol]) {
      const existing = holdings[symbol];
      const totalQty = existing.quantity + qty;
      const avgPrice = (existing.avgPrice * existing.quantity + price * qty) / totalQty;
      holdings[symbol] = {quantity: totalQty, avgPrice, asset: symbol.replace('USDT', '')};
    } else {
      holdings[symbol] = {quantity: qty, avgPrice: price, asset: symbol.replace('USDT', '')};
    }
    await AsyncStorage.setItem(KEYS.HOLDINGS, JSON.stringify(holdings));

    const transactions = await getTestnetOrderHistory();
    transactions.unshift({
      id: Date.now().toString(),
      orderId: Date.now(),
      side: 'BUY',
      symbol,
      executedQty: qty.toString(),
      price: price.toString(),
      total: totalCost,
      status: 'FILLED',
      time: Date.now(),
    });
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));

    return {
      success: true,
      message: `Bought ${qty.toFixed(5)} ${symbol.replace('USDT', '')} at $${price.toFixed(2)}`,
    };
  } catch (error) {
    console.error('Buy error:', error);
    return {success: false, message: 'Something went wrong!'};
  }
};

export const sellOnTestnet = async (symbol, quantity, livePrice) => {
  try {
    const qty = parseFloat(quantity);
    const price = parseFloat(livePrice);

    const holdings = await getTestnetHoldings();
    if (!holdings[symbol] || holdings[symbol].quantity <= 0) {
      return {success: false, message: "You don't own this coin!"};
    }
    if (qty > holdings[symbol].quantity) {
      return {success: false, message: `You only have ${holdings[symbol].quantity.toFixed(6)} available`};
    }
    if (qty <= 0) {
      return {success: false, message: 'Quantity must be greater than 0'};
    }
    try {
      const params = {symbol, side: 'SELL', type: 'MARKET', quantity: qty.toFixed(5)};
      const queryString = getSignedQueryString(params);
      await testnetClient.post(`/order?${queryString}`);
    } catch (apiError) {
      console.log('Testnet API failed:', apiError?.response?.data?.msg || apiError.message);
    }

    const totalEarned = qty * price;
    const balance = await getTestnetBalance();
    const newBalance = balance + totalEarned;
    await AsyncStorage.setItem(KEYS.BALANCE, JSON.stringify(newBalance));
    const newQty = holdings[symbol].quantity - qty;
    if (newQty <= 0.000001) {
      delete holdings[symbol];
    } else {
      holdings[symbol].quantity = newQty;
    }
    await AsyncStorage.setItem(KEYS.HOLDINGS, JSON.stringify(holdings));
    const transactions = await getTestnetOrderHistory();
    transactions.unshift({
      id: Date.now().toString(),
      orderId: Date.now(),
      side: 'SELL',
      symbol,
      executedQty: qty.toString(),
      price: price.toString(),
      total: totalEarned,
      status: 'FILLED',
      time: Date.now(),
    });
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));

    return {
      success: true,
      message: `Sold ${qty.toFixed(5)} ${symbol.replace('USDT', '')} at $${price.toFixed(2)}`,
    };
  } catch (error) {
    console.error('Sell error:', error);
    return {success: false, message: 'Something went wrong!'};
  }
};

export const getLivePrice = async symbol => {
  try {
    const response = await axios.get(`${BINANCE_BASE_URL}/ticker/price`, {
      params: {symbol},
    });
    return parseFloat(response.data.price);
  } catch (error) {
    console.error('fetch error:', error.message);
    return 0;
  }
};

export const resetTestnetWallet = async () => {
  await AsyncStorage.removeItem(KEYS.BALANCE);
  await AsyncStorage.removeItem(KEYS.HOLDINGS);
  await AsyncStorage.removeItem(KEYS.TRANSACTIONS);
  await AsyncStorage.setItem(KEYS.BALANCE, JSON.stringify(INITIAL_BALANCE));
};
