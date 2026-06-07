import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { getChartData } from '../../services/api';

const screenWidth = Dimensions.get('window').width;

const timeOptions = [
  { label: '1D', interval: '15m', limit: 96, wsInterval: '15m' },
  { label: '1W', interval: '1h', limit: 168, wsInterval: '1h' },
  { label: '1M', interval: '1d', limit: 30, wsInterval: '1d' },
  { label: '1Y', interval: '1w', limit: 52, wsInterval: '1w' },
];

export default function ChartContainer({
  symbol,
  currentPrice,
  setCurrentPrice,
}) {
  const [selected, setSelected] = useState(timeOptions[1]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [priceChange, setPriceChange] = useState(0);

  const wsRef = useRef(null);
  useEffect(() => {
    fetchHistoricalData();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [selected]);

  useEffect(() => {
    if (chartData.length > 0) connectWebSocket();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [chartData.length > 0, selected]);

  const fetchHistoricalData = async () => {
    try {
      setLoading(true);
      const data = await getChartData(
        symbol,
        selected.interval,
        selected.limit,
      );
      if (!Array.isArray(data) || data.length === 0) {
        setChartData([]);
        return;
      }
      const formattedData = data.map(candle => ({
        value: parseFloat(candle[4]),
        date: formatFullDate(candle[0]),
        label: formatTimeLabel(candle[0]),
        timestamp: candle[0],
      }));
      setChartData(formattedData);
      const lastPrice = parseFloat(data[data.length - 1][4]);
      const firstPrice = parseFloat(data[0][4]);
      setCurrentPrice(lastPrice);
      setPriceChange(((lastPrice - firstPrice) / firstPrice) * 100);
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = () => {
    if (wsRef.current) wsRef.current.close();
    const wsSymbol = symbol.toLowerCase();
    const wsUrl = `wss://stream.binance.com:9443/ws/${wsSymbol}@kline_${selected.wsInterval}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = event => {
      const message = JSON.parse(event.data);
      const kline = message.k;
      const livePrice = parseFloat(kline.c);

      setCurrentPrice(livePrice);

      setChartData(prevData => {
        if (prevData.length === 0) return prevData;
        const newData = [...prevData];
        newData[newData.length - 1] = {
          ...newData[newData.length - 1],
          value: livePrice,
        };
        const firstPrice = newData[0].value;
        setPriceChange(((livePrice - firstPrice) / firstPrice) * 100);
        return newData;
      });

      if (kline.x === true) {
        setChartData(prevData => {
          const newData = [...prevData];
          newData.shift();
          newData.push({
            value: livePrice,
            date: formatFullDate(Date.now()),
            label: formatTimeLabel(Date.now()),
            timestamp: Date.now(),
          });
          return newData;
        });
      }
    };

    ws.onerror = error => console.log('WebSocket error:', error);
    wsRef.current = ws;
  };

  const formatTimeLabel = timestamp => {
    const date = new Date(timestamp);
    if (selected.label === '1D') return date.getHours().toString();
    if (selected.label === '1W') {
      return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
    }
    if (selected.label === '1M') return date.getDate().toString();
    return date.toLocaleString('default', { month: 'short' });
  };

  const formatFullDate = timestamp => {
    const date = new Date(timestamp);
    if (selected.label === '1D' || selected.label === '1W') {
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    }
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isPositive = priceChange >= 0;
  const chartColor = isPositive ? '#00C853' : '#FF1744';
  const labelCount =
    selected.label === '1D'
      ? 6
      : selected.label === '1W'
      ? 7
      : selected.label === '1M'
      ? 6
      : 6;
  const labelInterval = Math.max(1, Math.floor(chartData.length / labelCount));
  const chartDataWithLabels = chartData.map((item, index) => ({
    ...item,
    labelTextStyle: { color: '#666', fontSize: 9 },
    label: index % labelInterval === 0 ? item.label : undefined,
  }));
  const chartWidth = screenWidth - 64;
  const spacing =
    chartData.length > 1 ? chartWidth / (chartData.length - 1) : 10;

  return (
    <View style={styles.container}>
      {currentPrice && (
        <View style={styles.priceRow}>
          <Text style={[styles.changeText, { color: chartColor }]}>
            {isPositive ? '▲' : '▼'} {Math.abs(priceChange).toFixed(2)}%
          </Text>
        </View>
      )}

      <View style={styles.timeRow}>
        {timeOptions.map(item => (
          <TouchableOpacity
            key={item.label}
            style={[
              styles.timeBtn,
              selected.label === item.label && styles.timeBtnActive,
            ]}
            onPress={() => setSelected(item)}
          >
            <Text
              style={[
                styles.timeBtnText,
                selected.label === item.label && styles.timeBtnTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingChart}>
          <ActivityIndicator size="large" color="#4285F4" />
        </View>
      ) : chartData.length > 0 ? (
        <View style={styles.chartWrapper}>
          <LineChart
            data={chartDataWithLabels}
            areaChart
            width={chartWidth}
            height={200}
            spacing={spacing}
            initialSpacing={0}
            endSpacing={0}
            color={chartColor}
            thickness={2}
            startFillColor={
              isPositive ? 'rgba(0,200,83,0.3)' : 'rgba(255,23,68,0.3)'
            }
            endFillColor={
              isPositive ? 'rgba(0,200,83,0.01)' : 'rgba(255,23,68,0.01)'
            }
            startOpacity={0.8}
            endOpacity={0.1}
            hideDataPoints
            curved
            hideRules
            hideYAxisText
            yAxisColor="transparent"
            xAxisColor="#333"
            xAxisLabelTextStyle={{ color: '#666', fontSize: 9 }}
            noOfSections={4}
            pointerConfig={{
              pointerStripColor: '#555',
              pointerStripWidth: 1,
              pointerColor: chartColor,
              radius: 5,
              pointerLabelWidth: 140,
              pointerLabelHeight: 50,
              activatePointersOnLongPress: false,
              autoAdjustPointerLabelPosition: true,
              pointerLabelComponent: items => {
                const item = items[0];
                return (
                  <View style={styles.tooltip}>
                    <Text style={styles.tooltipDate}>{item.date || ''}</Text>
                    <Text style={styles.tooltipPrice}>
                      ${item.value.toFixed(2)}
                    </Text>
                  </View>
                );
              },
            }}
          />
        </View>
      ) : (
        <Text style={styles.noDataText}>No data available</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    backgroundColor: '#141414',
    borderRadius: 16,
    padding: 16,
  },
  loadingChart: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartWrapper: {
    marginLeft: -8,
    overflow: 'hidden',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#1f1f1f',
  },
  timeBtnActive: {
    backgroundColor: '#4285F4',
  },
  timeBtnText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
  },
  timeBtnTextActive: {
    color: '#fff',
  },
  tooltip: {
    backgroundColor: '#1f1f1f',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  tooltipPrice: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  tooltipDate: {
    color: '#aaa',
    fontSize: 10,
    marginTop: 2,
  },
  noDataText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
    fontSize: 14,
  },
});
