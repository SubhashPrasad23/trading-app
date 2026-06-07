import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {'Join the Trading\nCommunity,\nStart Investing\nToday'}
      </Text>
      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.signupButton}
          onPress={() => navigation.navigate('Signup')}
        >
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 25,
    paddingVertical: 40,
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 80,
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 1,
    lineHeight: 30,
  },
  buttonGroup: {
    gap: 10,
  },
  loginButton: {
    backgroundColor: 'blue',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 999,
  },
  signupButton: {
    backgroundColor: 'green',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 999,
  },
  buttonText: {
    color: 'white',
  },
});
