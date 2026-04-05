import { useFitnessStore } from '@/store/useFitnessStore';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const COACH_PLANS = {
  Underweight: { 
    meals: ["Oatmeal with nuts & honey", "Chicken/Tofu with avocado rice", "Salmon and sweet potato"], 
    color: '#3498DB', 
    exercise: "Strength training (3-4x week) - Focus on building muscle mass." 
  },
  Normal: { 
    meals: ["Greek yogurt with berries", "Turkey/Veggie wrap", "Grilled lean protein with greens"], 
    color: '#2ECC71', 
    exercise: "Mixed training (3-5x week) - Balance cardio and weightlifting." 
  },
  Overweight: { 
    meals: ["Scrambled eggs with spinach", "Large green salad with lean protein", "Baked white fish and broccoli"], 
    color: '#F1C40F', 
    exercise: "Cardio focus (4-5x week) - Brisk walking, cycling, or swimming." 
  },
  Obese: { 
    meals: ["Boiled eggs & asparagus", "Zucchini noodles with chicken", "Steamed protein and leafy greens"], 
    color: '#E74C3C', 
    exercise: "Low-impact activity (Daily) - Focus on walking and joint-safe movement." 
  },
  Default: { 
    meals: ["Update your stats to see meals"], 
    color: '#BDC3C7', 
    exercise: "Update your stats to see exercise" 
  }
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { weight, height, dailyGoal, waterGoal, setProfile, clearAllData, isDarkMode } = useFitnessStore();

  const colors = {
    background: isDarkMode ? '#121212' : '#FFFDFD',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#2D3436',
    subText: isDarkMode ? '#A0A0A0' : '#636E72',
    inputBg: isDarkMode ? '#2C2C2C' : '#F9F9F9',
    border: isDarkMode ? '#333' : '#F0F0F0',
  };

  const [wInput, setWInput] = useState(weight > 0 ? weight.toString() : '');
  const [hInput, setHInput] = useState(height > 0 ? height.toString() : '');

  useEffect(() => {
    setWInput(weight > 0 ? weight.toString() : '');
    setHInput(height > 0 ? height.toString() : '');
  }, [weight, height]);

  const bmi = useMemo(() => (weight > 0 && height > 0) ? (weight / ((height / 100) ** 2)).toFixed(1) : '0.0', [weight, height]);
  const bmiValue = parseFloat(bmi);

  const status = useMemo(() => {
    if (bmiValue === 0) return { label: 'Default', color: '#BDC3C7' };
    if (bmiValue < 18.5) return { label: 'Underweight', color: '#3498DB' };
    if (bmiValue < 25) return { label: 'Normal', color: '#2ECC71' };
    if (bmiValue < 30) return { label: 'Overweight', color: '#F1C40F' };
    return { label: 'Obese', color: '#E74C3C' };
  }, [bmiValue]);

  const planDetails = COACH_PLANS[status.label as keyof typeof COACH_PLANS] || COACH_PLANS.Default;

  useEffect(() => {
    const w = parseFloat(wInput);
    const h = parseFloat(hInput);
    if (!isNaN(w) && !isNaN(h) && w > 0 && h > 0 && (w !== weight || h !== height)) {
      setProfile(w, h);
    }
  }, [wInput, hInput]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex1}>
        <ScrollView 
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20 }]} 
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.header, { color: colors.text }]}>Health Profile</Text>
          <Text style={[styles.subHeader, { color: colors.subText }]}>Coach FitBuddy uses this for your goals.</Text>

          {/* Stats Card */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Physical Stats</Text>
            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput 
                  style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]} 
                  keyboardType="decimal-pad" 
                  value={wInput} 
                  onChangeText={setWInput} 
                  placeholder="0.0" 
                  placeholderTextColor="#666" 
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Height (cm)</Text>
                <TextInput 
                  style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]} 
                  keyboardType="decimal-pad" 
                  value={hInput} 
                  onChangeText={setHInput} 
                  placeholder="0" 
                  placeholderTextColor="#666" 
                />
              </View>
            </View>
          </View>

          {/* BMI Card */}
          <View style={[styles.bmiCard, { backgroundColor: colors.card, borderLeftColor: planDetails.color, borderColor: colors.border }]}>
            <View>
              <Text style={[styles.bmiLabel, { color: colors.subText }]}>Current BMI</Text>
              <Text style={[styles.bmiValue, { color: planDetails.color }]}>{bmi}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: planDetails.color }]}>
              <Text style={styles.statusText}>{status.label}</Text>
            </View>
          </View>

          {/* Plan Details Card */}
          <View style={[styles.planCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.goalRow}>
              <View style={styles.statBox}>
                <Text style={styles.statIcon}>🎯</Text>
                <Text style={[styles.statLabel, { color: colors.text }]}>{dailyGoal} kcal</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statIcon}>💧</Text>
                <Text style={[styles.statLabel, { color: colors.text }]}>{waterGoal} Cups</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <Text style={[styles.planTitle, { color: colors.text }]}>🥗 Suggested Meals</Text>
            {planDetails.meals.map((meal, i) => (
              <View key={i} style={styles.mealRow}>
                <View style={[styles.dot, { backgroundColor: planDetails.color }]} />
                <Text style={[styles.mealText, { color: colors.text }]}>{meal}</Text>
              </View>
            ))}

            {/* RESTORED EXERCISE SECTION */}
            <Text style={[styles.planTitle, { color: colors.text, marginTop: 20 }]}>🏃 Recommended Exercise</Text>
            <View style={[styles.exerciseBox, { backgroundColor: isDarkMode ? '#2C2C2C' : '#F9F9F9', borderColor: colors.border }]}>
              <Text style={[styles.exerciseText, { color: colors.text }]}>{planDetails.exercise}</Text>
            </View>
          </View>

          {/* <TouchableOpacity 
            style={styles.resetButton} 
            onPress={() => Alert.alert("Reset All Data?", "This will wipe your history.", [{ text: "Cancel" }, { text: "Reset", onPress: clearAllData, style: 'destructive' }])}
          >
            <Text style={styles.resetText}>Reset All Progress Data</Text>
          </TouchableOpacity> */}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex1: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  header: { fontSize: 28, fontWeight: '800' },
  subHeader: { fontSize: 14, marginBottom: 20 },
  card: { padding: 20, borderRadius: 20, elevation: 2, marginBottom: 20, borderWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 15 },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between' },
  inputGroup: { width: '45%' },
  label: { fontSize: 12, color: '#B2BEC3', marginBottom: 5, fontWeight: '600' },
  input: { padding: 12, borderRadius: 12, fontSize: 18, fontWeight: 'bold', borderWidth: 1 },
  bmiCard: { padding: 20, borderRadius: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderLeftWidth: 8, elevation: 2, marginBottom: 20, borderWidth: 1 },
  bmiLabel: { fontSize: 14, fontWeight: '600' },
  bmiValue: { fontSize: 32, fontWeight: '900' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  planCard: { padding: 20, borderRadius: 20, elevation: 2, marginBottom: 30, borderWidth: 1 },
  planTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { alignItems: 'center', flex: 1 },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statLabel: { fontSize: 16, fontWeight: '700' },
  divider: { height: 1, marginVertical: 15 },
  mealRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 10 },
  mealText: { fontSize: 15, fontWeight: '500' },
  exerciseBox: { padding: 15, borderRadius: 12, borderWidth: 1 },
  exerciseText: { fontSize: 14, lineHeight: 20, fontWeight: '600', fontStyle: 'italic' },
  resetButton: { padding: 15, alignItems: 'center' },
  resetText: { color: '#FF7675', fontWeight: 'bold', fontSize: 13 },
});