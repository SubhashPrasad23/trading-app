import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Linking } from 'react-native';
import React from 'react';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function NewsDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { news } = route.params;

  const openInBrowser = () => {
    if (news.url) {
      Linking.openURL(news.url);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="white" />
        <Text style={styles.headerTitle}>News</Text>
      </TouchableOpacity>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {news.image ? (
          <Image source={{ uri: news.image }} style={styles.image} />
        ) : null}

        <Text style={styles.headline}>{news.headline}</Text>

        <View style={styles.meta}>
          <Text style={styles.source}>{news.source}</Text>
          <Text style={styles.date}>{news.datetime}</Text>
        </View>

        <Text style={styles.summary}>{news.summary}</Text>

        <TouchableOpacity style={styles.readMoreButton} onPress={openInBrowser}>
          <Text style={styles.readMoreText}>Read Full Article</Text>
          <Ionicons name="open-outline" size={16} color="#4285F4" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
  },
  headline: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
    marginBottom: 12,
  },
  meta: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  source: {
    color: '#4285F4',
    fontSize: 13,
    fontWeight: '500',
  },
  date: {
    color: 'gray',
    fontSize: 13,
  },
  summary: {
    color: '#ccc',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 30,
  },
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#141414',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 40,
  },
  readMoreText: {
    color: '#4285F4',
    fontSize: 14,
    fontWeight: '600',
  },
});
