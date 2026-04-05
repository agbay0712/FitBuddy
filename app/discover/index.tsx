import { useFitnessStore } from '@/store/useFitnessStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Data and Component Imports
import { ARTICLES, BODY_TYPES, VIDEOS } from './articleData';
import QuizTab from './QuizTab';

const { width } = Dimensions.get('window');

const STORAGE_KEYS = {
  UNLOCKED: 'quiz_unlocked_count',
  COMPLETED: 'quiz_completed_indexes',
};

const DAILY_TRIVIA = [
  '💡 Tip: Stay hydrated! Even 2% dehydration can reduce strength and focus.',
  '💡 Tip: Consistency beats intensity. 10 mins daily > 1 hour once a week!',
  '💡 Tip: Strength training builds muscle AND bone density.',
  '💡 Tip: Sleep is when muscles recover. Aim for 7-9 hours.',
  '💡 Tip: Protein isn\'t just for muscles, it also keeps you full and supports metabolism.',
  '💡 Tip: Walking after meals can help regulate blood sugar levels.',
  '💡 Tip: Stretching improves flexibility and reduces injury risk.',
  '💡 Tip: Listen to your body. Rest when you feel fatigued.',
  '💡 Tip: Set realistic goals. Small, consistent changes lead to lasting results.',
  '💡 Tip: Track your progress. Seeing improvement motivates you to keep going.',
];

export default function DiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useFitnessStore();
  const [activeTab, setActiveTab] = useState<'Read' | 'Watch' | 'Quiz'>('Read');

  // --- PERSISTENT QUIZ STATE ---
  const [unlockedCount, setUnlockedCount] = useState<number>(1);
  const [completedIndexes, setCompletedIndexes] = useState<number[]>([]);

  // 1. LOAD PROGRESS FROM STORAGE ON MOUNT
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const savedLevel = await AsyncStorage.getItem(STORAGE_KEYS.UNLOCKED);
        const savedCompleted = await AsyncStorage.getItem(STORAGE_KEYS.COMPLETED);
        
        if (savedLevel) setUnlockedCount(JSON.parse(savedLevel));
        if (savedCompleted) setCompletedIndexes(JSON.parse(savedCompleted));
      } catch (e) {
        console.error("Failed to load quiz progress", e);
      }
    };
    loadProgress();
  }, []);

  // 2. SAVE PROGRESS TO STORAGE WHENEVER IT CHANGES
  useEffect(() => {
    const saveProgress = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.UNLOCKED, JSON.stringify(unlockedCount));
        await AsyncStorage.setItem(STORAGE_KEYS.COMPLETED, JSON.stringify(completedIndexes));
      } catch (e) {
        console.error("Failed to save quiz progress", e);
      }
    };
    saveProgress();
  }, [unlockedCount, completedIndexes]);

  // --- COLORS & TRIVIA LOGIC ---
  const colors = useMemo(() => ({
    background: isDarkMode ? '#121212' : '#F8F9FA',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#222222',
    accent: '#FF6B6B',
    tabInactive: isDarkMode ? '#333' : '#E0E0E0',
    triviaBg: isDarkMode ? '#2C2C2C' : '#FFF3E0',
    triviaText: '#1863e2',
  }), [isDarkMode]);

  const trivia = useMemo(() => {
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return DAILY_TRIVIA[dayOfYear % DAILY_TRIVIA.length];
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: 'Health Hub', headerShown: true }} />
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 100, paddingTop: insets.top }}
      >
        {/* HEADER & DAILY TRIVIA */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Discover 💡</Text>
          <View style={[styles.triviaBox, { backgroundColor: colors.triviaBg }]}>
            <Text style={[styles.triviaText, { color: colors.triviaText }]}>{trivia}</Text>
          </View>
        </View>

        {/* BODY TYPES SECTION */}
        <Text style={[styles.sectionLabel, { color: colors.text, marginLeft: 20 }]}>Find Your Body Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingLeft: 20, marginBottom: 25 }}>
          {BODY_TYPES.map((body) => (
            <View key={body.id} style={[styles.bodyCard, { backgroundColor: colors.card, margin: 5 }]}>
              <Image source={body.image} style={styles.bodyImage} />
              <View style={styles.bodyInfo}>
                <Text style={[styles.bodyLabel, { color: colors.text }]}>{body.emoji} {body.label}</Text>
                <Text style={[styles.bodyTraits, { color: isDarkMode ? '#AAA' : '#666' }]}>{body.traits}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* TABS */}
        <View style={styles.tabContainer}>
          {['Read', 'Watch', 'Quiz'].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab as any)}
              style={[styles.tab, { backgroundColor: activeTab === tab ? colors.accent : colors.tabInactive }]}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? '#FFF' : colors.text }]}>
                {tab === 'Read' ? '📖 Read' : tab === 'Watch' ? '🎥 Watch' : '🧠 Quiz'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* CONTENT AREA */}
        <View style={{ paddingHorizontal: 20 }}>
          {activeTab === 'Read' && ARTICLES.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={[styles.articleCard, { backgroundColor: colors.card }]}
              onPress={() => router.push(`/discover/${item.id}`)}
            >
              <Image source={{ uri: item.image }} style={styles.cardImage} />
              <View style={styles.cardContent}>
                <Text style={styles.categoryTag}>{item.category}</Text>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
              </View>
            </TouchableOpacity>
          ))}

          {activeTab === 'Watch' && VIDEOS.map((video) => (
            <TouchableOpacity 
              key={video.id} 
              style={[styles.videoCard, { backgroundColor: colors.card }]}
              onPress={() => Linking.openURL(video.url)}
            >
              <Image source={{ uri: video.thumbnail }} style={styles.videoThumb} />
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{video.title}</Text>
              </View>
            </TouchableOpacity>
          ))}

          {activeTab === 'Quiz' && (
            <QuizTab 
              colors={colors} 
              unlockedCount={unlockedCount}
              setUnlockedCount={setUnlockedCount}
              completedIndexes={completedIndexes}
              setCompletedIndexes={setCompletedIndexes}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: 20 },
  title: { fontSize: 32, fontWeight: '900', marginBottom: 15 },
  triviaBox: { padding: 18, borderRadius: 15, borderLeftWidth: 6, borderLeftColor: '#FFB74D', marginBottom: 10 },
  triviaText: { fontSize: 14, fontWeight: '700', lineHeight: 22 },
  sectionLabel: { fontSize: 18, fontWeight: '800', marginBottom: 15 },
  bodyCard: { width: width * 0.65, borderRadius: 24, overflow: 'hidden', marginRight: 15, elevation: 4 },
  bodyImage: { width: '100%', height: 130 },
  bodyInfo: { padding: 15 },
  bodyLabel: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  bodyTraits: { fontSize: 12, lineHeight: 18 },
  tabContainer: { flexDirection: 'row', marginHorizontal: 20, gap: 10, marginBottom: 25 },
  tab: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  tabText: { fontWeight: 'bold', fontSize: 14 },
  articleCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 20, elevation: 3 },
  cardImage: { width: '100%', height: 160 },
  cardContent: { padding: 18 },
  categoryTag: { color: '#FF6B6B', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', marginBottom: 6 },
  cardTitle: { fontSize: 19, fontWeight: 'bold' },
  videoCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 20, elevation: 3 },
  videoThumb: { width: '100%', height: 190 },
});