import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// --- TYPES ---

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  timestamp: number;
}

export interface WeightEntry {
  id: string;
  weight: number;
  date: string; // YYYY-MM-DD
}

export interface DayHistory {
  date: string;
  totalCalories: number;
  foods: FoodEntry[];
}

export interface FavoriteFood {
  id: string;
  name: string;
  calories: number;
}

interface FitnessState {
  dailyGoal: number;
  foodEntries: FoodEntry[];
  weightHistory: WeightEntry[];
  history: DayHistory[];
  favorites: FavoriteFood[];
  lastOpened: string;
  weight: number;
  height: number;
  waterGoal: number; // in ml
  stepGoal: number;
  waterIntake: number; // current ml
  isDarkMode: boolean;

  // Actions
  addFood: (name: string, calories: number) => void;
  updateFood: (id: string, newName: string, newKcal: number) => void;
  removeFood: (id: string) => void;
  addWeight: (weight: number) => void;
  addFavorite: (name: string, calories: number) => void;
  removeFavorite: (id: string) => void;
  setDailyGoal: (goal: number) => void;
  checkAndResetDay: () => void;
  clearAllData: () => void;
  addWater: (amount: number) => void;
  resetWater: () => void;
  setProfile: (weight: number, height: number) => void;
  toggleDarkMode: () => void;
}

// --- STORE ---

export const useFitnessStore = create<FitnessState>()(
  persist(
    (set, get) => ({
      // Initial Values
      dailyGoal: 2000,
      foodEntries: [],
      weightHistory: [],
      history: [],
      favorites: [],
      waterGoal: 2500, // Default 2.5L
      waterIntake: 0,
      stepGoal: 8000,
      weight: 0,
      height: 0,
      lastOpened: new Date().toISOString().split('T')[0],
      isDarkMode: false,

      // --- Water Logic ---
      addWater: (amount) => set((state) => ({ 
        waterIntake: state.waterIntake + amount 
      })),
      
      resetWater: () => set({ waterIntake: 0 }),

      // --- Profile & Goals Logic ---
      setProfile: (w, h) => {
        const heightInMeters = h / 100;
        const bmi = h > 0 ? w / (heightInMeters * heightInMeters) : 0;

        // 1. Calories (Mifflin-St Jeor simplified)
        let suggestedKcal = Math.round((10 * w) + (6.25 * h) + 500);
        if (bmi > 25) suggestedKcal -= 300;
        if (bmi > 0 && bmi < 18.5) suggestedKcal += 400;

        // 2. Water (35ml per kg of body weight)
        const suggestedWater = Math.round(w * 35) || 2500;

        // 3. Step Goal (BMI Based)
        let suggestedSteps = 8000;
        if (bmi >= 30) suggestedSteps = 12000;
        else if (bmi >= 25) suggestedSteps = 10000;
        else if (bmi > 0 && bmi < 18.5) suggestedSteps = 5000;

        set({
          weight: w,
          height: h,
          dailyGoal: suggestedKcal > 1000 ? suggestedKcal : 2000,
          waterGoal: suggestedWater,
          stepGoal: suggestedSteps
        });

        get().addWeight(w);
      },

      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      // --- Food Logic ---
      addFood: (name, calories) => set((state) => ({
        foodEntries: [...state.foodEntries, { 
          id: Date.now().toString(), 
          name, 
          calories, 
          timestamp: Date.now() 
        }]
      })),

      updateFood: (id, newName, newKcal) => set((state) => ({
        foodEntries: state.foodEntries.map((f) => 
          f.id === id ? { ...f, name: newName, calories: newKcal } : f
        )
      })),

      removeFood: (id) => set((state) => ({
        foodEntries: state.foodEntries.filter(f => f.id !== id)
      })),

      // --- Weight Logic ---
      addWeight: (weightValue) => {
        if (weightValue <= 0) return;
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          const filtered = state.weightHistory.filter(w => w.date !== today);
          return {
            weight: weightValue, // Also update the current weight
            weightHistory: [...filtered, { 
              id: Date.now().toString(), 
              weight: weightValue, 
              date: today 
            }]
          };
        });
      },

      // --- Favorites Logic ---
      addFavorite: (name, calories) => set((state) => ({
        favorites: [...state.favorites, { id: Date.now().toString(), name, calories }]
      })),

      removeFavorite: (id) => set((state) => ({
        favorites: state.favorites.filter(f => f.id !== id)
      })),

      setDailyGoal: (goal) => set({ dailyGoal: goal }),

      // --- Daily Reset Logic ---
      checkAndResetDay: () => {
        const today = new Date().toISOString().split('T')[0];
        const { lastOpened, foodEntries, history } = get();

        if (lastOpened !== today) {
          const total = foodEntries.reduce((sum, f) => sum + f.calories, 0);
          
          // Save yesterday's food to history
          const newHistory = total > 0
            ? [...history, { date: lastOpened, totalCalories: total, foods: foodEntries }]
            : history;

          set({
            waterIntake: 0, // Reset water for the new day
            history: newHistory,
            foodEntries: [], // Clear food for the new day
            lastOpened: today
          });
        }
      },

      clearAllData: () => set({
        foodEntries: [],
        weightHistory: [],
        history: [],
        favorites: [],
        dailyGoal: 2000,
        waterIntake: 0,
        weight: 0,
        height: 0,
        stepGoal: 8000
      }),
    }),
    {
      name: 'fitbuddy-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);