import { useFitnessStore } from '@/store/useFitnessStore';
import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { 
    dailyGoal, 
    waterGoal, 
    stepGoal, 
    isDarkMode, 
    toggleDarkMode, 
    clearAllData 
  } = useFitnessStore();
  
  // Local state for the text inputs
  const [kcal, setKcal] = useState(dailyGoal.toString());
  const [water, setWater] = useState(waterGoal.toString());
  const [steps, setSteps] = useState(stepGoal.toString());

  // Animation for dark mode toggle
  const animatedValue = useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;

  const handleTranslate = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 38]
  });

  const sunOpacity = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0]
  });

  const moonOpacity = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1]
  });

  const trackColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#E1E5FB', '#2C3A5D']
  });

  const handleColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FFFFFF', '#1E1E1E']
  });

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isDarkMode ? 1 : 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [isDarkMode]);

  /**
   * IMPORTANT: This effect listens for changes in the store.
   * If the Profile Screen calculates a new BMI and updates the dailyGoal,
   * these inputs will refresh to reflect the new recommendation.
   */
  useEffect(() => {
    setKcal(dailyGoal.toString());
    setWater(waterGoal.toString());
    setSteps(stepGoal.toString());
  }, [dailyGoal, waterGoal, stepGoal]);

  // Dynamic Styles based on Dark Mode
  const themeContainer = isDarkMode ? '#121212' : '#FBFCFF';
  const themeCard = isDarkMode ? '#1E1E1E' : '#FFF';
  const themeText = isDarkMode ? '#FFFFFF' : '#1A1A1A';
  const themeSubText = isDarkMode ? '#A0A0A0' : '#95A5A6';
  const themeInput = isDarkMode ? '#2C2C2C' : '#F8F9FB';
  const themeBorder = isDarkMode ? '#333' : '#F0F0F0';

  const handleSaveAll = () => {
    const newKcal = parseInt(kcal);
    const newWater = parseInt(water);
    const newSteps = parseInt(steps);

    if ([newKcal, newWater, newSteps].some(val => isNaN(val) || val <= 0)) {
      Alert.alert("Invalid Input", "Please ensure all goals are positive numbers.");
      return;
    }

    // Update the store manually if the user overrides the coach
    useFitnessStore.setState({ 
      dailyGoal: newKcal, 
      waterGoal: newWater, 
      stepGoal: newSteps 
    });
    
    Alert.alert("Success 💪", "Targets updated!");
  };

  const confirmReset = () => {
    Alert.alert(
      "Reset Everything?",
      "This will permanently delete your history and logs. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset All Data", style: "destructive", onPress: clearAllData }
      ]
    );
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: themeContainer, paddingTop: insets.top }]}
      contentContainerStyle={styles.scrollContent}
    >
      <Text style={[styles.title, { color: themeText }]}>Settings ⚙️</Text>

      {/* --- APPEARANCE SECTION --- */}
      <View style={[styles.sectionCard, { backgroundColor: themeCard }]}>
        <Text style={[styles.sectionTitle, { color: themeText }]}>Appearance</Text>
        <View style={styles.row}>
          <View>
            <Text style={[styles.settingLabel, { color: themeText }]}>Dark Mode</Text>
            <Text style={styles.infoText}>Easy on the eyes at night</Text>
          </View>
          <TouchableOpacity onPress={toggleDarkMode} style={styles.toggleContainer} activeOpacity={0.9}>
            <Animated.View style={[styles.toggleTrack, { backgroundColor: isDarkMode ? '#1B263B' : '#E1E5FB' }]}> 
              <Animated.View style={[styles.trackFill, { transform: [{ translateX: handleTranslate }], backgroundColor: trackColor }]} />
              <View style={styles.trackIcons}>
                <Ionicons name="sunny" size={14} color={isDarkMode ? '#7A8BB8' : '#FFD166'} />
                <Ionicons name="moon" size={14} color={isDarkMode ? '#F4F4F4' : '#7A8BB8'} />
              </View>
              <Animated.View style={[styles.toggleHandle, { transform: [{ translateX: handleTranslate }], backgroundColor: handleColor }]}> 
                <Animated.View style={[styles.iconWrapper, { opacity: sunOpacity }]}> 
                  <Ionicons name="sunny" size={18} color="#FFA500" />
                </Animated.View>
                <Animated.View style={[styles.iconWrapper, styles.iconAbsolute, { opacity: moonOpacity }]}> 
                  <Ionicons name="moon" size={18} color="#6E82C4" />
                </Animated.View>
              </Animated.View>
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      {/* --- TARGETS SECTION --- */}
      <View style={[styles.sectionCard, { backgroundColor: themeCard }]}>
        <Text style={[styles.sectionTitle, { color: themeText }]}>Daily Targets</Text>
        <Text style={[styles.coachNotice, { color: themeSubText }]}>
          Calculated based on your Profile BMI. You can override them here.
        </Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Calorie Goal (kcal)</Text>
          <TextInput 
            style={[styles.input, { backgroundColor: themeInput, color: themeText, borderColor: themeBorder }]}
            keyboardType="numeric"
            value={kcal}
            onChangeText={setKcal}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Water Goal (Glasses)</Text>
          <TextInput 
            style={[styles.input, { backgroundColor: themeInput, color: themeText, borderColor: themeBorder }]}
            keyboardType="numeric"
            value={water}
            onChangeText={setWater}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Step Goal</Text>
          <TextInput 
            style={[styles.input, { backgroundColor: themeInput, color: themeText, borderColor: themeBorder }]}
            keyboardType="numeric"
            value={steps}
            onChangeText={setSteps}
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveAll}>
          <Text style={styles.saveButtonText}>Manual Override Targets</Text>
        </TouchableOpacity>
      </View>

      {/* --- DANGER ZONE --- */}
      <View style={[styles.sectionCard, { backgroundColor: themeCard }]}>
        <Text style={[styles.sectionTitle, { color: '#FF7675' }]}>Danger Zone</Text>
        <Text style={[styles.infoText, { color: themeSubText }]}>
          Clearing data will remove all weight history and calorie logs permanently.
        </Text>
        <TouchableOpacity style={styles.resetButton} onPress={confirmReset}>
          <Text style={styles.resetButtonText}>Reset FitBuddy Progress</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: themeSubText }]}>FitBuddy v1.3</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 25, paddingBottom: 60 },
  title: { fontSize: 32, fontWeight: '900', marginBottom: 25 },
  sectionCard: { 
    borderRadius: 25, 
    padding: 20, 
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 20 },
  coachNotice: { fontSize: 12, marginBottom: 20, fontStyle: 'italic' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontSize: 16, fontWeight: '700' },
  toggleContainer: { padding: 10, alignItems: 'center', justifyContent: 'center' },
  toggleTrack: {
    width: 76,
    height: 36,
    borderRadius: 999,
    padding: 2,
    justifyContent: 'center',
    overflow: 'hidden'
  },
  trackFill: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 999,
    top: 2,
    left: 2
  },
  trackIcons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    alignItems: 'center',
    zIndex: 0
  },
  toggleHandle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
    zIndex: 1
  },
  iconWrapper: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconAbsolute: {
    position: 'absolute'
  },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 11, color: '#95A5A6', fontWeight: '700', marginBottom: 8, textTransform: 'uppercase' },
  input: { 
    borderRadius: 12, 
    padding: 15, 
    fontSize: 18, 
    fontWeight: '700', 
    borderWidth: 1 
  },
  saveButton: { backgroundColor: '#4A90E2', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  saveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  infoText: { fontSize: 12, color: '#95A5A6', marginTop: 4 },
  resetButton: { 
    padding: 15, 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: '#FF7675', 
    alignItems: 'center',
    marginTop: 15 
  },
  resetButtonText: { color: '#FF7675', fontWeight: 'bold' },
  footer: { marginTop: 10, alignItems: 'center' },
  footerText: { fontSize: 12 }
});