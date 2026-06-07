import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import React from 'react';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

const menus = [
  { id: '1', name: 'Profile Setting', icon: 'person-outline', screen: 'ProfileSetting' },
  { id: '2', name: 'Payment Method', icon: 'card-outline', screen: 'PaymentMethod' },
  { id: '3', name: 'Security', icon: 'shield-checkmark-outline', screen: 'Security' },
  { id: '4', name: 'Help And Support', icon: 'help-circle-outline', screen: 'HelpAndSupport' },
  { id: '5', name: 'Log out', icon: 'log-out-outline', screen: null },
];

export default function ProfileScreen() {
  const navigation = useNavigation();
  const auth = useAuth();

  const handlePress = (item) => {
    if (item.screen) {
      navigation.navigate(item.screen);
    } else if (auth && auth.logout) {
      auth.logout();
    }
  };

  const renderListItem = ({ item }) => (
    <TouchableOpacity style={styles.listItem} onPress={() => handlePress(item)}>
      <View style={styles.listItemLeft}>
        <Ionicons name={item.icon} size={22} color="white" />
        <Text style={styles.listItemText}>{item.name}</Text>
      </View>
      <Ionicons name="chevron-forward-outline" size={20} color="gray" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <Ionicons name="notifications-outline" color="white" size={24} />
      </View>

      <View style={styles.profileSection}>
        <View style={styles.profileInfo}>
          <View style={styles.avatar} />
          <View style={styles.profileTextContainer}>
            <Text style={styles.profileName}>John Wekintem</Text>
            <Text style={styles.profileEmail}>Johnwekintem@gmail.com</Text>
            <Text style={styles.profilePhone}>911234567890</Text>
          </View>
        </View>
      </View>

      <View style={styles.settingsContainer}>
        <View style={styles.listContainer}>
          <Text style={styles.settingsTitle}>Settings</Text>
          <FlatList
            data={menus}
            keyExtractor={(item) => item.id}
            renderItem={renderListItem}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
    paddingVertical: 15,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontWeight: '600',
    fontSize: 18,
  },
  profileSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50,
  },
  profileInfo: {
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    height: 80,
    width: 80,
    backgroundColor: 'red',
    borderRadius: 999,
  },
  profileTextContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileName: {
    color: 'white',
    fontWeight: '600',
  },
  profileEmail: {
    color: 'gray',
    fontSize: 13,
  },
  profilePhone: {
    color: 'gray',
    fontSize: 14,
  },
  settingsContainer: {
    flex: 1,
    marginTop: 30,
  },
  settingsTitle: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  listContainer: {
    backgroundColor: '#141414',
    borderRadius: 15,
    overflow: 'hidden',
    padding: 0,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  listItemText: {
    color: 'white',
    fontSize: 14,
  },
  separator: {
    height: 1,
    backgroundColor: '#2a2a2a',
    marginHorizontal: 20,
  },
});
