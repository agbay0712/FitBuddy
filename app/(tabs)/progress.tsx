import { useFitnessStore } from '@/store/useFitnessStore';
import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import GoogleFit, { Scopes } from 'react-native-google-fit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 70;
const CHART_HEIGHT = 200;
const PADDING = { top: 16, bottom: 28, left: 40, right: 12 };

// LANDMARK DATA
const LANDMARKS = [
  { name: "The Starting Line", steps: 0, desc: "Your journey through history begins here!" },
  { name: "Roman Colosseum", steps: 1000, desc: "You've walked a full lap around the Gladiator's arena." },
  { name: "Eiffel Tower", steps: 3000, desc: "You've climbed the height of the Iron Lady twice!" },
  { name: "Great Pyramid of Giza", steps: 6000, desc: "You've circled the base of the last Ancient Wonder." },
  { name: "The Great Wall", steps: 10000, desc: "You've patrolled a legendary section of the Wall!" },
  { name: "Mount Olympus", steps: 15000, desc: "You've reached the home of the Gods. Legend status!" }
];

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();

  // Store state
  const {
    weightHistory, weight, height, setProfile,
    stepGoal, isDarkMode, waterIntake, waterGoal, addWater
  } = useFitnessStore();

  const [weightInput, setWeightInput] = useState<string>('');
  const [currentStepCount, setCurrentStepCount] = useState<number>(0);
  const [weeklySteps, setWeeklySteps] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);

  const colors = {
    background: isDarkMode ? '#121212' : '#FFFDFD',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#222222',
    subText: isDarkMode ? '#A0A0A0' : '#666666',
    border: isDarkMode ? '#333' : '#F0F0F0',
    inputBg: isDarkMode ? '#2C2C2C' : '#F7F7F7',
    chartLine: isDarkMode ? '#FF8787' : '#FF6B6B',
    chartGrid: isDarkMode ? '#333333' : '#F0F0F0',
    chartDot: isDarkMode ? '#FF8787' : '#FF6B6B',
    chartLabel: isDarkMode ? '#A0A0A0' : '#999999',
    stepPrimary: isDarkMode ? '#1A5F8E' : '#3498DB',
    accent: isDarkMode ? '#FFD700' : '#E67E22',
    predictionBg: isDarkMode ? '#1A252F' : '#E1F5FE',
    predictionText: isDarkMode ? '#81ECEC' : '#0288D1',
  };

  // --- BMI CALCULATION ---
  const bmiData = useMemo(() => {
    if (weight > 0 && height > 0) {
      const hMeters = height / 100;
      const val = weight / (hMeters * hMeters);
      let cat = "Healthy";
      let col = "#2ECC71";
      if (val < 18.5) { cat = "Underweight"; col = "#3498DB"; }
      else if (val >= 25 && val < 30) { cat = "Overweight"; col = "#F1C40F"; }
      else if (val >= 30) { cat = "Obese"; col = "#E74C3C"; }
      return { value: val.toFixed(1), category: cat, color: col };
    }
    return null;
  }, [weight, height]);

  // --- LANDMARK LOGIC ---
  const currentLandmark = useMemo(() => {
    return [...LANDMARKS].reverse().find(l => currentStepCount >= l.steps) || LANDMARKS[0];
  }, [currentStepCount]);

  const nextLandmark = useMemo(() => {
    return LANDMARKS.find(l => l.steps > currentStepCount) || null;
  }, [currentStepCount]);

  const progressToNext = useMemo(() => {
    if (!nextLandmark) return 1;
    const lower = currentLandmark.steps;
    const upper = nextLandmark.steps;
    return Math.max(0, Math.min(1, (currentStepCount - lower) / (upper - lower)));
  }, [currentStepCount, currentLandmark, nextLandmark]);

  // --- AI WEIGHT PREDICTION ---
  const predictedWeightLoss = useMemo(() => {
    const dailyCals = currentStepCount * 0.04;
    const monthlyCals = dailyCals * 30;
    const kgLost = monthlyCals / 7700;
    return weight > 0 ? (weight - kgLost).toFixed(1) : null;
  }, [currentStepCount, weight]);

  // --- STEP TRACKING LOGIC ---
  const syncSteps = async () => {
    try {
      if (Platform.OS === 'android') {
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION
        );
        if (!hasPermission) {
          const status = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION
          );
          if (status !== PermissionsAndroid.RESULTS.GRANTED) return;
        }
      }

      const auth = await GoogleFit.authorize({
        scopes: [Scopes.FITNESS_ACTIVITY_READ, Scopes.FITNESS_BODY_READ],
      });

      if (auth.success) {
        GoogleFit.startRecording(() => {}, ["step"]);
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();

        // --- Today's steps ---
        const res = await GoogleFit.getDailyStepCountSamples({
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        });

        if (res) {
          const estimated = res.find(
            s => s.source === 'com.google.android.gms:estimated_steps'
          );
          if (estimated && estimated.steps.length > 0) {
            setCurrentStepCount(estimated.steps[0].value);
          }
        }

        // --- Weekly steps ---
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);

        const weekRes = await GoogleFit.getDailyStepCountSamples({
          startDate: weekStart.toISOString(),
          endDate: end.toISOString(),
        });

        if (weekRes) {
          // Try sources in order of preference — different devices return different sources
          const weeklyEstimated =
            weekRes.find(s => s.source === 'com.google.android.gms:estimated_steps') ||
            weekRes.find(s => s.source === 'com.google.android.gms:merge_step_deltas') ||
            weekRes.find(s => s.steps && s.steps.length > 0); // fallback: first source with any data

          if (weeklyEstimated) {
            const stepMap: { [key: string]: number } = {};

            weeklyEstimated.steps.forEach((s: any) => {
              // Google Fit returns { date: "YYYY-MM-DD", value: N }
              // Use the date field directly as the key — no Date conversion needed
              if (!s.date) return;
              stepMap[s.date] = (stepMap[s.date] || 0) + s.value;
            });

            // Build the 7-day array ending TODAY
            // index 0 = 6 days ago ... index 6 = today
            const finalWeeklyCounts: number[] = [];
            for (let i = 6; i >= 0; i--) {
              const d = new Date();
              d.setDate(d.getDate() - i);
              // Format as YYYY-MM-DD to match Google Fit's date key exactly
              const dStr = d.toISOString().split('T')[0];
              finalWeeklyCounts.push(stepMap[dStr] || 0);
            }

            setWeeklySteps(finalWeeklyCounts);
          } else {
            console.warn('❌ No valid step source found in weekRes');
          }
        }
      }
    } catch (err) {
      console.error("Health Sync Error:", err);
    }
  };

  useEffect(() => {
    syncSteps();
    const interval = setInterval(syncSteps, 10000);
    return () => clearInterval(interval);
  }, []);

  // --- WEIGHT CHART LOGIC ---
  const chartLayout = useMemo(() => {
    const chartData = [...weightHistory]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((item) => ({ date: item.date, value: item.weight }));

    if (chartData.length < 2) return null;
    const values = chartData.map((d) => d.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1;
    const innerW = CHART_WIDTH - PADDING.left - PADDING.right;
    const innerH = CHART_HEIGHT - PADDING.top - PADDING.bottom;

    const points = chartData.map((d, i) => ({
      x: PADDING.left + (i / (chartData.length - 1)) * innerW,
      y: PADDING.top + innerH - ((d.value - minVal) / range) * innerH,
    }));

    return {
      points,
      polylineStr: points.map((p) => `${p.x},${p.y}`).join(' '),
      yLabels: [
        { label: maxVal.toFixed(1), y: PADDING.top },
        { label: minVal.toFixed(1), y: PADDING.top + innerH },
      ],
    };
  }, [weightHistory]);

  const handleWeightSubmit = () => {
    const num = parseFloat(weightInput);
    if (!isNaN(num) && num > 0) {
      setProfile(num, height);
      setWeightInput('');
      Alert.alert('Success ✅', 'Weight updated!');
    }
  };

  // --- WEEKLY BAR CHART VALUES ---
  // Build the full display array: past 6 days from weeklySteps, today from currentStepCount
  const weeklyDisplayValues = useMemo(() => {
    return weeklySteps.map((val, i) => (i === 6 ? currentStepCount : val));
  }, [weeklySteps, currentStepCount]);

  // Use the actual highest value across the week for scaling (not just stepGoal)
  const weeklyMax = useMemo(() => {
    // Scale against actual weekly data only — not stepGoal
    // This ensures bar height differences are clearly visible
    return Math.max(...weeklyDisplayValues, 1);
  }, [weeklyDisplayValues]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          <Text style={[styles.title, { color: colors.text }]}>Your Journey 📈</Text>

          {/* 📍 Landmark Tracker */}
          <View style={[styles.landmarkCard, { backgroundColor: colors.card, borderColor: colors.accent }]}>
            <View style={styles.landmarkIconBg}>
              <Text style={{ fontSize: 24 }}>🏛️</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.landmarkTitle, { color: colors.accent }]}>
                Current: {currentLandmark.name}
              </Text>
              {nextLandmark ? (
                <>
                  <Text style={[styles.landmarkName, { color: colors.text }]}>
                    {(nextLandmark.steps - currentStepCount).toLocaleString()} steps to {nextLandmark.name}
                  </Text>
                  <View style={styles.miniProgressBg}>
                    <View
                      style={[
                        styles.miniProgressFill,
                        { width: `${progressToNext * 100}%`, backgroundColor: colors.accent },
                      ]}
                    />
                  </View>
                </>
              ) : (
                <Text style={[styles.landmarkName, { color: colors.text }]}>
                  Maximum Rank Reached! 👑
                </Text>
              )}
            </View>
          </View>

          {/* Steps Main Card */}
          <View style={[styles.stepsCard, { backgroundColor: colors.stepPrimary }]}>
            <View style={styles.stepsHeader}>
              <Text style={styles.stepsLabel}>Daily Steps</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Real-Time</Text>
              </View>
            </View>
            <View style={styles.stepsMain}>
              <Text style={styles.stepsValue}>{currentStepCount.toLocaleString()}</Text>
              <Text style={styles.stepsGoal}>/ {stepGoal.toLocaleString()}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(currentStepCount / (stepGoal || 1), 1) * 100}%` },
                ]}
              />
            </View>
          </View>

          {/* 📊 Weekly Step Bar Chart — FIXED */}
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Activity</Text>

            <Svg width={CHART_WIDTH} height={150}>
              {(() => {
                // Draw goal line if stepGoal fits within visible range
                const barMaxHeight = 80;
                const baselineY = 105;
                const goalLineY = baselineY - Math.min((stepGoal / weeklyMax) * barMaxHeight, barMaxHeight);
                const showGoalLine = stepGoal <= weeklyMax * 1.1;
                return showGoalLine ? (
                  <G key="goal-line">
                    <Line
                      x1={PADDING.left} y1={goalLineY}
                      x2={CHART_WIDTH - PADDING.right} y2={goalLineY}
                      stroke={colors.accent} strokeWidth={1} strokeDasharray="4,3"
                      opacity={0.5}
                    />
                    <SvgText
                      x={CHART_WIDTH - PADDING.right - 2} y={goalLineY - 3}
                      fontSize={8} fill={colors.accent} textAnchor="end"
                    >
                      Goal
                    </SvgText>
                  </G>
                ) : null;
              })()}
              {weeklyDisplayValues.map((displayValue, i) => {
                const isToday = i === 6;

                // Dynamic day label based on actual calendar day
                const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
                const date = new Date();
                date.setDate(date.getDate() - (6 - i));
                const dayLabel = days[date.getDay()];

                const barMaxHeight = 80;
                // Scale bars relative to the actual weekly max so differences are visible
                const barHeight = Math.max(
                  displayValue > 0 ? 4 : 0, // show a sliver for any non-zero day
                  (displayValue / weeklyMax) * barMaxHeight
                );

                // FIX: Evenly space bars across the full chart width
                const barWidth = 15;
                const barAreaWidth = CHART_WIDTH - PADDING.left - PADDING.right;
                const spacing = barAreaWidth / 7;
                const x = PADDING.left + i * spacing + (spacing - barWidth) / 2;

                const baselineY = 105;
                const barY = baselineY - barHeight;

                // Format label: show 'k' for thousands
                const formattedValue =
                  displayValue >= 1000
                    ? `${(displayValue / 1000).toFixed(1)}k`
                    : String(displayValue);

                return (
                  <G key={`bar-${i}`}>
                    {/* Bar */}
                    <Rect
                      x={x}
                      y={barY}
                      width={barWidth}
                      height={barHeight}
                      rx={4}
                      fill={isToday ? colors.accent : colors.stepPrimary}
                    />

                    {/* FIX: Step count label above bar — always shown */}
                    <SvgText
                      x={x + barWidth / 2}
                      y={barY - 4}
                      fontSize={9}
                      fontWeight={isToday ? 'bold' : 'normal'}
                      fill={isToday ? colors.accent : colors.chartLabel}
                      textAnchor="middle"
                    >
                      {formattedValue}
                    </SvgText>

                    {/* Day label below bar */}
                    <SvgText
                      x={x + barWidth / 2}
                      y={baselineY + 18}
                      fontSize={11}
                      fontWeight={isToday ? 'bold' : 'normal'}
                      fill={isToday ? colors.text : colors.chartLabel}
                      textAnchor="middle"
                    >
                      {dayLabel}
                    </SvgText>
                  </G>
                );
              })}
            </Svg>

            <View style={styles.chartFooter}>
              <Text style={[styles.predictionSub, { textAlign: 'center' }]}>
                Last Sync: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>

          {/* 💧 The Water Cooler */}
          <View style={[styles.waterCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.waterHeader}>
              <View>
                <Text style={[styles.waterTitle, { color: colors.text }]}>The Water Cooler 💧</Text>
                <Text style={[styles.waterSub, { color: colors.subText }]}>Goal: {waterGoal}ml</Text>
              </View>
              <Text style={[styles.waterValue, { color: colors.stepPrimary }]}>
                {waterIntake} <Text style={{ fontSize: 12 }}>ml</Text>
              </Text>
            </View>

            <View style={styles.waterBarBg}>
              <View
                style={[
                  styles.waterBarFill,
                  {
                    width: `${Math.min((waterIntake / (waterGoal || 1)) * 100, 100)}%`,
                    backgroundColor: colors.stepPrimary,
                  },
                ]}
              />
            </View>

            <View style={styles.waterActions}>
              <TouchableOpacity
                style={[styles.waterBtn, { backgroundColor: colors.inputBg }]}
                onPress={() => addWater(250)}
              >
                <Text style={{ fontSize: 18 }}>🥛</Text>
                <Text style={[styles.waterBtnText, { color: colors.text }]}>+250ml</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.waterBtn, { backgroundColor: colors.inputBg }]}
                onPress={() => addWater(500)}
              >
                <Text style={{ fontSize: 18 }}>🧊</Text>
                <Text style={[styles.waterBtnText, { color: colors.text }]}>+500ml</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* AI Weight Prediction Card */}
          {predictedWeightLoss && (
            <View style={[styles.predictionCard, { backgroundColor: colors.predictionBg }]}>
              <Text style={[styles.predictionTitle, { color: colors.predictionText }]}>
                30-Day Weight Forecast 🔮
              </Text>
              <Text style={[styles.predictionText, { color: colors.text }]}>
                At your current pace, you're on track to weigh{' '}
                <Text style={{ fontWeight: 'bold' }}>{predictedWeightLoss}kg</Text> by next month.
              </Text>
              <Text style={styles.predictionSub}>*Based on current active calorie burn rate</Text>
            </View>
          )}

          {/* Weight Section with BMI */}
          <View
            style={[
              styles.currentWeightCard,
              { backgroundColor: isDarkMode ? '#B33939' : '#FF6B6B' },
            ]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={styles.label}>Current Weight</Text>
                <Text style={styles.weightValue}>
                  {weight > 0 ? weight : '--'} <Text style={styles.unit}>kg</Text>
                </Text>
              </View>
              {bmiData && (
                <View style={[styles.bmiBadge, { backgroundColor: bmiData.color }]}>
                  <Text style={styles.bmiText}>BMI: {bmiData.value}</Text>
                  <Text style={styles.bmiCategory}>{bmiData.category}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Weight Trend Chart */}
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Weight Trend</Text>
            {chartLayout ? (
              <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
                {chartLayout.yLabels.map((l, i) => (
                  <G key={`y-${i}`}>
                    <Line
                      x1={PADDING.left}
                      y1={l.y}
                      x2={CHART_WIDTH - PADDING.right}
                      y2={l.y}
                      stroke={colors.chartGrid}
                      strokeDasharray="4,4"
                    />
                    <SvgText
                      x={PADDING.left - 6}
                      y={l.y + 4}
                      fontSize={10}
                      fill={colors.chartLabel}
                      textAnchor="end"
                    >
                      {l.label}
                    </SvgText>
                  </G>
                ))}
                <Polyline
                  points={chartLayout.polylineStr}
                  fill="none"
                  stroke={colors.chartLine}
                  strokeWidth={3}
                />
                {chartLayout.points.map((p, i) => (
                  <Circle
                    key={`p-${i}`}
                    cx={p.x}
                    cy={p.y}
                    r={4}
                    fill={colors.chartDot}
                    stroke={colors.card}
                    strokeWidth={2}
                  />
                ))}
              </Svg>
            ) : (
              <Text style={{ color: colors.subText, textAlign: 'center' }}>
                Keep logging to see weight trend!
              </Text>
            )}
          </View>

          {/* Update Input Section */}
          <View style={[styles.inputCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.inputLabel, { color: colors.subText }]}>Update Today's Weight</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text }]}
                keyboardType="decimal-pad"
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder="0.0"
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: isDarkMode ? '#4A90E2' : '#333' }]}
                onPress={handleWeightSubmit}
              >
                <Text style={styles.btnText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  title: { fontSize: 28, fontWeight: 'bold', marginVertical: 20 },

  // Landmark Styles
  landmarkCard: {
    flexDirection: 'row', padding: 15, borderRadius: 20, borderWidth: 2,
    marginBottom: 20, alignItems: 'center', borderStyle: 'dashed',
  },
  landmarkIconBg: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: 'rgba(230, 126, 34, 0.1)',
    justifyContent: 'center', alignItems: 'center', marginRight: 15,
  },
  landmarkTitle: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  landmarkName: { fontSize: 16, fontWeight: 'bold', marginVertical: 2 },
  miniProgressBg: {
    height: 4, backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 2, marginTop: 8, width: '100%',
  },
  miniProgressFill: { height: '100%', borderRadius: 2 },

  // Water Cooler Styles
  waterCard: { padding: 20, borderRadius: 25, borderWidth: 1, marginBottom: 20 },
  waterHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 15,
  },
  waterTitle: { fontSize: 16, fontWeight: 'bold' },
  waterSub: { fontSize: 12, marginTop: 2 },
  waterValue: { fontSize: 24, fontWeight: '900' },
  waterBarBg: {
    height: 8, backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 4, overflow: 'hidden', marginBottom: 20,
  },
  waterBarFill: { height: '100%', borderRadius: 4 },
  waterActions: { flexDirection: 'row', gap: 12 },
  waterBtn: {
    flex: 1, height: 50, borderRadius: 15,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  waterBtnText: { fontWeight: '700', fontSize: 13 },

  // Prediction Styles
  predictionCard: {
    padding: 20, borderRadius: 25, marginBottom: 20,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  predictionTitle: { fontSize: 12, fontWeight: '800', marginBottom: 5, textTransform: 'uppercase' },
  predictionText: { fontSize: 15, lineHeight: 22 },
  predictionSub: { fontSize: 10, color: '#999', marginTop: 10, fontStyle: 'italic' },

  // BMI Styles
  bmiBadge: { padding: 10, borderRadius: 15, alignItems: 'center', minWidth: 100, elevation: 3 },
  bmiText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  bmiCategory: { color: '#FFF', fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },

  // Base Styles
  stepsCard: { padding: 20, borderRadius: 25, marginBottom: 20, elevation: 4 },
  stepsHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  stepsLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '700' },
  badge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  stepsMain: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 15 },
  stepsValue: { color: '#FFF', fontSize: 34, fontWeight: '900' },
  stepsGoal: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginLeft: 8 },
  progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#FFF', borderRadius: 3 },
  currentWeightCard: { padding: 20, borderRadius: 25, marginBottom: 20 },
  weightValue: { color: '#FFF', fontSize: 38, fontWeight: '900' },
  label: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  unit: { fontSize: 16 },
  chartCard: { padding: 15, borderRadius: 25, borderWidth: 1, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15 },
  chartFooter: { marginTop: 15 },
  inputCard: { padding: 20, borderRadius: 25, borderWidth: 1, marginBottom: 20 },
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, borderRadius: 15, padding: 15, fontSize: 16 },
  btn: { paddingHorizontal: 20, borderRadius: 15, justifyContent: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold' },
});