import { useFitnessStore } from '@/store/useFitnessStore';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import CircularProgress from 'react-native-circular-progress-indicator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // 1. Pulling state from Store - using waterIntake (ml)
  const { 
    foodEntries, addFood, dailyGoal, history, checkAndResetDay, 
    favorites, addFavorite, removeFavorite, removeFood, updateFood, 
    waterIntake, addWater, isDarkMode 
  } = useFitnessStore();

  // 2. Dynamic Theme Colors
  const colors = {
    background: isDarkMode ? '#121212' : '#FFFDFD',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#333333',
    subText: isDarkMode ? '#A0A0A0' : '#666666',
    border: isDarkMode ? '#333333' : '#F0F0F0',
    inputBg: isDarkMode ? '#2C2C2C' : '#FFFFFF',
    placeholder: isDarkMode ? '#666' : '#CCC',
    waterBg: isDarkMode ? '#1A237E' : '#E3F2FD',
    waterBorder: isDarkMode ? '#283593' : '#BBDEFB'
  };

  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<{id: string, name: string, calories: string} | null>(null);

  // Calculate cups based on 250ml per cup
  const waterCups = Math.floor(waterIntake / 250);

  const totalCalories = useMemo(() => 
    foodEntries.reduce((sum, item) => sum + item.calories, 0), 
  [foodEntries]);

  const buddy = useMemo(() => 
    getBuddyMessage(totalCalories, dailyGoal, history.length, isDarkMode),
  [totalCalories, dailyGoal, history.length, isDarkMode]);

  const getProgressColor = () => {
    const ratio = totalCalories / dailyGoal;
    if (ratio > 1.0) return '#FF6B6B';
    if (ratio >= 0.85) return '#4CAF50';
    return isDarkMode ? '#4A90E2' : '#64B5F6';
  };

  useEffect(() => {
    checkAndResetDay();
  }, []);

  const handleQuickAdd = (item: any) => addFood(item.name, item.calories);

  const handleAdd = (saveToFav = false) => {
    if (foodName && calories) {
      const kcal = parseInt(calories);
      if (saveToFav) addFavorite(foodName, kcal);
      addFood(foodName, kcal);
      setFoodName('');
      setCalories('');
    }
  };

  // --- WATER HANDLERS ---
  // IMPORTANT: We pass numbers explicitly to avoid passing the event object
  const handleAddWater = () => addWater(250); 
  const handleRemoveWater = () => addWater(-250);

  const openEdit = (item: any) => {
    setEditingItem({ id: item.id, name: item.name, calories: item.calories.toString() });
    setEditModalVisible(true);
  };

  const saveEdit = () => {
    if (editingItem) {
      updateFood(editingItem.id, editingItem.name, parseInt(editingItem.calories));
      setEditModalVisible(false);
      setEditingItem(null);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

        <View style={styles.headerRow}>
          <Text style={[styles.appTitle, { color: colors.text }]}>My Fitness</Text>
          <TouchableOpacity 
            style={[styles.discoverCircle, { backgroundColor: isDarkMode ? '#333' : '#FFF3E0' }]}
            onPress={() => router.push('/discover')}
          >
            <Text style={{ fontSize: 20 }}>💡</Text>
          </TouchableOpacity>
        </View>
        
        {/* 1. Buddy Message Card */}
        <View style={[styles.buddyCard, { backgroundColor: buddy.bg, borderColor: buddy.border }]}>
          <View style={styles.avatarContainer}>
            <Text style={styles.buddyEmoji}>{buddy.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.coachName, { color: isDarkMode ? '#AAA' : '#666' }]}>Coach FitBuddy</Text>
            <Text style={[styles.buddyText, { color: isDarkMode ? '#EEE' : '#333' }]}>{buddy.text}</Text>
          </View>
        </View>

        {/* 2. Visual Progress & Water Row */}
        <View style={styles.statsContainer}>
          <CircularProgress
            value={totalCalories}
            radius={55}
            maxValue={dailyGoal}
            title={'kcal'}
            activeStrokeColor={getProgressColor()}
            inActiveStrokeColor={isDarkMode ? '#333' : '#F0F0F0'}
            titleColor={colors.text}
            subtitleColor={colors.subText}
            subtitle={`Goal: ${dailyGoal}`}
            duration={1000}
          />
          
          <View style={[styles.waterCard, { backgroundColor: colors.waterBg, borderColor: colors.waterBorder }]}>
            <View style={styles.waterHeader}>
              <View>
                <Text style={[styles.waterTitle, { color: isDarkMode ? '#90CAF9' : '#0D47A1' }]}>Hydration</Text>
                <Text style={[styles.waterSub, { color: isDarkMode ? '#64B5F6' : '#1976D2' }]}>{waterCups} cups ({waterIntake}ml)</Text>
              </View>
            </View>
            <View style={styles.waterGrid}>
              {[...Array(12)].map((_, i) => (
                <TouchableOpacity 
                  key={i} 
                  onPress={handleAddWater} 
                  onLongPress={handleRemoveWater} 
                  delayLongPress={300}
                >
                  <Text style={[styles.drop, { opacity: i < waterCups ? 1 : 0.2 }]}>💧</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* 3. Favorites Bar */}
        <View style={{ marginBottom: 15 }}>
          <Text style={[styles.sectionLabel, { color: colors.subText }]}>Quick Add ⭐</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
            {favorites.length > 0 ? (
              favorites.map((fav) => (
                <TouchableOpacity 
                  key={fav.id} 
                  style={[styles.favChip, { backgroundColor: colors.card, borderColor: isDarkMode ? '#555' : '#FFD700' }]} 
                  onPress={() => handleQuickAdd(fav)}
                >
                  <Text style={[styles.favText, { color: colors.text }]}>{fav.name}</Text>
                  <Text style={styles.favKcal}>{fav.calories}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={[styles.emptyText, { color: colors.placeholder }]}>No favorites yet.</Text>
            )}
          </ScrollView>
        </View>

        {/* 4. Input Section */}
        <View style={[styles.inputCard, { backgroundColor: colors.card }]}>
          <TextInput 
            placeholder="Food name..." 
            placeholderTextColor={colors.placeholder}
            value={foodName} 
            onChangeText={setFoodName} 
            style={[styles.inputMain, { color: colors.text }]} 
          />
          <TextInput 
            placeholder="Kcal" 
            placeholderTextColor={colors.placeholder}
            value={calories} 
            keyboardType="numeric" 
            onChangeText={setCalories} 
            style={[styles.inputKcal, { color: colors.text, borderLeftColor: colors.border }]} 
          />
          <TouchableOpacity style={styles.addButton} onPress={() => handleAdd(false)}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: isDarkMode ? '#3F3B5A' : '#6e698d', marginLeft: 8 }]} 
            onPress={() => handleAdd(true)}
          >
            <Text style={[styles.addButtonText, { fontSize: 15 }]}>⭐</Text>
          </TouchableOpacity>
        </View>

        {/* 5. Food List */}
        <FlatList
          data={[...foodEntries].reverse()}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.foodItem, { backgroundColor: colors.card, borderColor: colors.border }]} 
              onPress={() => openEdit(item)}
            >
              <Text style={[styles.foodName, { color: colors.text }]}>{item.name}</Text>
              <Text style={styles.foodKcal}>{item.calories} kcal</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={<Text style={[styles.listEmpty, { color: colors.placeholder }]}>Nothing logged yet today.</Text>}
        />

        {/* 6. Edit Modal */}
        <Modal visible={isEditModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Entry</Text>
              <TextInput 
                style={[styles.modalInput, { color: colors.text, borderColor: colors.border }]} 
                value={editingItem?.name} 
                onChangeText={(t) => setEditingItem(prev => prev ? {...prev, name: t} : null)}
              />
              <TextInput 
                style={[styles.modalInput, { color: colors.text, borderColor: colors.border }]} 
                keyboardType="numeric"
                value={editingItem?.calories} 
                onChangeText={(t) => setEditingItem(prev => prev ? {...prev, calories: t} : null)}
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity onPress={() => setEditModalVisible(false)} style={styles.cancelBtn}>
                  <Text style={{ color: colors.subText }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={saveEdit} style={styles.saveBtn}>
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </View>
  );
}

const getBuddyMessage = (total: number, goal: number, historyCount: number, isDark: boolean) => {
  const ratio = total / goal;
  if (total === 0) return {
    text: `Rise and shine! Day ${historyCount + 1}. Ready to fuel up?`,
    bg: isDark ? '#1A237E' : '#E3F2FD',
    border: isDark ? '#283593' : '#BBDEFB',
    emoji: '👟'
  };
  if (ratio < 0.85) return {
    text: "Great choices so far! You've got room for a healthy snack.",
    bg: isDark ? '#1B5E20' : '#E8F5E9',
    border: isDark ? '#2E7D32' : '#C8E6C9',
    emoji: '🏋️‍♂️'
  };
  if (ratio <= 1.0) return {
    text: "Spot on! You've hit your target perfectly. Stay disciplined!",
    bg: isDark ? '#33691E' : '#F1F8E9',
    border: isDark ? '#558B2F' : '#DCEDC8',
    emoji: '🏆'
  };
  return {
    text: "You've fueled up heavy today! Listen to your body and hydrate.",
    bg: isDark ? '#4E342E' : '#FFF3E0',
    border: isDark ? '#5D4037' : '#FFE0B2',
    emoji: '🧘'
  };
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  buddyCard: { padding: 16, borderRadius: 24, flexDirection: 'row', alignItems: 'center', marginVertical: 15, borderWidth: 1 },
  avatarContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255, 255, 255, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  buddyEmoji: { fontSize: 30 },
  coachName: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  buddyText: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 18 },
  statsContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  waterCard: { flex: 1, marginLeft: 15, padding: 12, borderRadius: 20, borderWidth: 1 },
  waterHeader: { marginBottom: 6 },
  waterTitle: { fontWeight: 'bold', fontSize: 13 },
  waterSub: { fontSize: 11 },
  waterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  drop: { fontSize: 18 },
  sectionLabel: { fontSize: 14, fontWeight: '600' },
  favChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 15, marginRight: 8, borderWidth: 1, flexDirection: 'row' },
  favText: { fontWeight: 'bold', fontSize: 13 },
  favKcal: { fontSize: 11, color: '#FF6B6B', marginLeft: 4 },
  emptyText: { fontSize: 12, fontStyle: 'italic', marginTop: 5 },
  inputCard: { flexDirection: 'row', padding: 8, borderRadius: 15, marginBottom: 15, alignItems: 'center', elevation: 4, shadowOpacity: 0.1, shadowRadius: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 } },
  inputMain: { flex: 1, padding: 8, fontSize: 15 },
  inputKcal: { width: 50, textAlign: 'center', borderLeftWidth: 1, fontSize: 15 },
  addButton: { backgroundColor: '#FF6B6B', width: 35, height: 35, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  addButtonText: { color: '#fff', fontSize: 20, fontWeight: 'bold'},
  foodItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderRadius: 12, marginBottom: 8, borderWidth: 1 },
  foodName: { fontSize: 15 },
  foodKcal: { fontWeight: 'bold', color: '#FF6B6B' },
  listEmpty: { textAlign: 'center', marginTop: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { padding: 25, borderRadius: 25, width: '85%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  modalInput: { borderWidth: 1, padding: 12, borderRadius: 12, marginBottom: 12, fontSize: 16 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 15, marginTop: 10 },
  cancelBtn: { padding: 10 },
  saveBtn: { backgroundColor: '#FF6B6B', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  discoverCircle: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 3,
  },
});