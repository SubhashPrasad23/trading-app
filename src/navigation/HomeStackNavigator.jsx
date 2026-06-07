import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import HomeScreen from '../screens/home/HomeScreen';
import StockDetailScreen from '../screens/home/StockDetailScreen';
import NewsDetailScreen from '../screens/home/NewsDetailScreen';
import TradeScreen from '../screens/home/TradeScreen';

const Stack = createNativeStackNavigator();

export default function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="StockDetail" component={StockDetailScreen} />
      <Stack.Screen name="NewsDetail" component={NewsDetailScreen} />
      <Stack.Screen name="Trade" component={TradeScreen} />
    </Stack.Navigator>
  );
}
