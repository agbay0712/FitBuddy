import { DayHistory, useFitnessStore } from '@/store/useFitnessStore';
import React, { useMemo } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { history, dailyGoal, isDarkMode } = useFitnessStore();

  const colors = {
    background: isDarkMode ? '#121212' : '#FBFCFF',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#1A1A1A',
    subText: isDarkMode ? '#A0A0A0' : '#95A5A6',
    border: isDarkMode ? '#333' : '#F0F0F0',
    chartBg: isDarkMode ? '#1E1E1E' : '#FFF',
  };

  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [history]);

  const last7Days = useMemo(() => {
    return [...history]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7);
  }, [history]);

  const renderItem = ({ item }: { item: DayHistory }) => {
    const kcalDiff = item.totalCalories - dailyGoal;
    const isOver = kcalDiff > 100; 
    const isUnder = kcalDiff < -200; 
    const isPerfect = !isOver && !isUnder;

    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardTop}>
          <View style={styles.dateContainer}>
            <Text style={[styles.dayText, { color: colors.text }]}>
              {new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })}
            </Text>
            <Text style={[styles.dateText, { color: colors.subText }]}>
              {new Date(item.date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}
            </Text>
          </View>
          
          <View style={[
            styles.statusBadge, 
            { backgroundColor: isPerfect ? '#00D1B2' : (isOver ? '#FF3860' : '#FFDD57') }
          ]}>
            <Text style={[styles.statusText, { color: (isUnder && !isDarkMode) ? '#444' : '#FFF' }]}>
              {isPerfect ? '🎯 ON TARGET' : (isOver ? '🔥 SURPLUS' : '⚡ DEFICIT')}
            </Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.text }]}>{item.totalCalories}</Text>
            <Text style={styles.statLab}>kcal</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.text }]}>{item.foods.length}</Text>
            <Text style={styles.statLab}>meals</Text>
          </View>
        </View>

        <View style={[styles.activitySummary, { backgroundColor: isDarkMode ? '#2C2C2C' : '#F8F9FB' }]}>
          <Text style={styles.summaryTitle}>🕒 RECAP</Text>
          {item.foods.slice(0, 2).map(f => (
            <Text key={f.id} style={[styles.foodText, { color: colors.subText }]} numberOfLines={1}>
              🥗 {f.name} <Text style={{fontWeight: '700', color: colors.text}}>+{f.calories}</Text>
            </Text>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Activity Logs 🕒</Text>
        <Text style={[styles.subtitle, { color: colors.subText }]}>Tracking your consistency over time.</Text>
      </View>

      {last7Days.length > 0 && (
        <View style={[styles.chartArea, { backgroundColor: colors.chartBg }]}>
          <View style={styles.barContainer}>
            {last7Days.map((day, i) => {
              const heightPct = Math.min((day.totalCalories / dailyGoal) * 100, 100);
              return (
                <View key={i} style={styles.barWrapper}>
                   <View style={[
                     styles.bar, 
                     { height: `${heightPct}%`, backgroundColor: day.totalCalories > dailyGoal ? '#FF3860' : '#4A90E2' }
                   ]} />
                   <Text style={styles.barDay}>{new Date(day.date).toLocaleDateString('en-US', { weekday: 'narrow' })}</Text>
                </View>
              );
            })}
          </View>
          <View style={[styles.chartLegend, { borderTopColor: colors.border }]}>
            <Text style={styles.chartLabel}>WEEKLY CALORIE LOAD</Text>
          </View>
        </View>
      )}

      <FlatList
        data={sortedHistory}
        keyExtractor={(item) => item.date}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyEmoji}>🏆</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Ready to start?</Text>
            <Text style={[styles.emptySub, { color: colors.subText }]}>History appears here after your first full day!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 25, paddingVertical: 15 },
  title: { fontSize: 32, fontWeight: '900' },
  subtitle: { fontSize: 14, fontWeight: '500' },
  chartArea: { marginHorizontal: 25, marginBottom: 25, padding: 20, borderRadius: 25, elevation: 1 },
  barContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 80, marginBottom: 12 },
  barWrapper: { alignItems: 'center', flex: 1 },
  bar: { width: 10, borderRadius: 5, opacity: 0.9 },
  barDay: { fontSize: 10, color: '#BDC3C7', marginTop: 8, fontWeight: '800' },
  chartLegend: { borderTopWidth: 1, paddingTop: 8, alignItems: 'center' },
  chartLabel: { fontSize: 10, color: '#BDC3C7', letterSpacing: 1.5, fontWeight: '700' },
  listContent: { paddingHorizontal: 25, paddingBottom: 40 },
  card: { borderRadius: 24, padding: 20, marginBottom: 16, elevation: 3, borderWidth: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  dateContainer: { flexDirection: 'column' },
  dayText: { fontSize: 18, fontWeight: '900', textTransform: 'uppercase' },
  dateText: { fontSize: 13, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: '900' },
  statsContainer: { flexDirection: 'row', paddingVertical: 10, justifyContent: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 24, fontWeight: '900' },
  statLab: { fontSize: 12, color: '#BDC3C7', fontWeight: '700', textTransform: 'uppercase' },
  statDivider: { width: 1, height: '80%', alignSelf: 'center' },
  activitySummary: { marginTop: 15, padding: 15, borderRadius: 18 },
  summaryTitle: { fontSize: 11, fontWeight: '900', color: '#BDC3C7', marginBottom: 8 },
  foodText: { fontSize: 14, marginBottom: 4 },
  emptyView: { flex: 1, alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 60, marginBottom: 15 },
  emptyTitle: { fontSize: 20, fontWeight: '900' },
  emptySub: { fontSize: 14, textAlign: 'center', paddingHorizontal: 50, marginTop: 10 }
});