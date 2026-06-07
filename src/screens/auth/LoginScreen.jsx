import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <View style={styles.formWrapper}>
        <View style={styles.inputGroup}>
          <View>
            <Text style={styles.label}>Username</Text>
            <TextInput
              placeholder="Username"
              placeholderTextColor={'#808080'}
              style={styles.input}
            />
          </View>
          <View>
            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholder="Email"
              placeholderTextColor={'#808080'}
              style={styles.input}
            />
          </View>
          <View>
            <Text style={styles.label}>Password</Text>
            <TextInput
              placeholder="Password"
              placeholderTextColor={'#808080'}
              style={styles.input}
            />
          </View>
          <Text style={styles.agreementText}>
            I agree to all Term, Privacy Policy and fees
          </Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={() => login()}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 25,
    paddingVertical: 40,
    flex: 0.80,
    justifyContent: 'space-between',
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 1,
    alignSelf: 'center',
  },
  formWrapper: {
    gap: 50,
  },
  inputGroup: {
    gap: 15,
  },
  label: {
    color: 'gray',
    paddingBottom: 10,
  },
  input: {
    borderColor: '#808080',
    color: 'white',
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  agreementText: {
    color: 'white',
  },
  button: {
    backgroundColor: 'blue',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 999,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});
