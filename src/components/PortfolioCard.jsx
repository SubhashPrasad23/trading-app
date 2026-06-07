import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CryptoIcon } from '@vnaidin/react-native-cryptocurrency-icons';


export default function PortfolioCard({ item }) {
  return (
    <View style={styles.card}>
      <View>
        <View style={styles.logo}>
          <CryptoIcon
            symbol={item.name.toLowerCase()}
            size={50}
          />

        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.symbol}>{item.symbol}</Text>
          <Text style={styles.name}>{item.name}</Text>
        </View>
      </View>
      <View>
        <Text style={styles.price}>{item.price}</Text>
        <Text style={[styles.change, { color: item.changePositive ? 'green' : 'red' }]}>
          {item.change}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 130,
    backgroundColor: '#141414',
    borderRadius: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: '#222',
    elevation: 10,
    gap: 14,
  },
  logo: {
    height: 50,
    width: 50,
    borderRadius: 10,
  },
  infoContainer: {
    paddingTop: 10,
  },
  symbol: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: 12,
  },
  name: {
    color: 'gray',
    fontSize: 11,
  },
  price: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
  change: {
    fontSize: 10,
  },
});
