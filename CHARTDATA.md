# OHLCV Chart Data

## What is OHLCV?

OHLCV is a common format used by trading platforms to represent market data.

| Letter | Meaning     |   Description                                            |
| ------ | ----------- | ------------------------------------------------------ |
| O      | Open Price  | - price when candle started                            |
| H      | High Price  | - highest price in that period                         |
| L      | Low Price   | - lowest price in that period                          |
| C      | Close Price | - price when candle ended - WE USE THIS FOR LINE CHART |
| V      | Volume      | - how much was traded                                  |

### Response Format
```js
[
  1718000000000, // Open Time
  "68000.00",    // Open Price
  "68500.00",    // High Price
  "67800.00",    // Low Price
  "68250.00",    // Close Price
  "1500.45",     // Volume
  1718003599999  // Close Time
]
```

### HOW IT WORKS:
- We request candle data from Binance Klines API
- Each candle represents a time period (15min, 1hr, 1day, 1week) 
- Binance returns an array where each item is: 
[0] Open time (timestamp) 
[1] Open price 
[2] High price 
[3] Low price 
[4] Close price <-- WE USE THIS FOR THE LINE CHART 
[5] Volume 
[6] Close time 

PARAMS: 
- symbol -> "BTCUSDT" (which coin) 
- interval ->
"15m" | "1h" | "1d" | "1w" (candle size) 
- limit ->
 96 | 168 | 30 | 52 (how many candles) 
 

EXAMPLE

getChartData("BTCUSDT", "1h", 168) 

- Gets 168 hourly candles (= 1 week of data) 
- We extract Close price [4] from each candle 
- Plot those prices as a line chart


Result:
168 hourly candles are returned, representing approximately one week of market activity.


## Why We Use Close Price

For the line chart, we extract:

candle[4]; which represents the Close Price.

Example:
const chartData = candles.map(candle => ({
  value: parseFloat(candle[4]),
}));

Close prices are commonly used because they represent the final price of each trading period and provide a clean visualization of market trends.
