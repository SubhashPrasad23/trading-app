const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const path = require('path');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    blockList: [
      // Block all .cxx build directories inside node_modules (works on Windows & Unix)
      /node_modules[/\\].*[/\\]android[/\\]\.cxx[/\\].*/,
    ],
  },
  watcher: {
    additionalExts: [],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
