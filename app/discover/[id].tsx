import { useFitnessStore } from '@/store/useFitnessStore';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ARTICLES } from './articleData';

const { width } = Dimensions.get('window');

export default function ArticleDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useFitnessStore();

  const colors = {
    background: isDarkMode ? '#121212' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#222222',
    accent: '#FF6B6B',
    bodyText: isDarkMode ? '#CCCCCC' : '#333333',
  };

  const article = useMemo(
    () => ARTICLES.find((item) => item.id === params.id),
    [params.id]
  );

  if (!article) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }]}> 
        <Text style={[styles.title, { color: colors.text }]}>Article not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: article.title, headerShown: true }} />
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + 20, paddingBottom: 40, backgroundColor: colors.background }]}>
        {article.image ? (
          <Image source={{ uri: article.image }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={[styles.heroImage, styles.fallbackImage]}>
            <Text style={styles.fallbackText}>Image unavailable</Text>
          </View>
        )}
        <Text style={styles.categoryTag}>{article.category}</Text>
        <Text style={[styles.title, { color: colors.text }]}>{article.title}</Text>
        <Text style={[styles.body, { color: colors.bodyText }]}>{article.fullText}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>← Back to Discover</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1 },
  heroImage: { width: width - 40, height: 220, borderRadius: 20, alignSelf: 'center', marginBottom: 20 },
  fallbackImage: { backgroundColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' },
  fallbackText: { color: '#777', fontSize: 14, fontWeight: '600' },
  categoryTag: { color: '#FF6B6B', fontSize: 12, fontWeight: '800', textTransform: 'uppercase', marginBottom: 8, marginLeft: 20 },
  title: { fontSize: 26, fontWeight: '900', marginBottom: 15, marginHorizontal: 20 },
  body: { fontSize: 16, lineHeight: 24, marginHorizontal: 20, marginBottom: 30 },
  backButton: { marginHorizontal: 20, paddingVertical: 14, borderRadius: 16, backgroundColor: '#FF6B6B', alignItems: 'center' },
  backText: { color: '#FFF', fontWeight: 'bold' },
});
