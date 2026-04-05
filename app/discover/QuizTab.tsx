import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { QUIZ_QUESTIONS } from './quizData';

export default function QuizTab({ 
  colors, 
  unlockedCount, 
  setUnlockedCount, 
  completedIndexes, 
  setCompletedIndexes 
}: any) {
  const [view, setView] = useState<'grid' | 'play'>('grid');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const question = QUIZ_QUESTIONS[currentIdx];

  const handleStartQuestion = (index: number) => {
    setCurrentIdx(index);
    setAnswer('');
    setStatus('idle');
    setView('play');
  };

  const checkAnswer = () => {
    const isRight = answer.trim().toLowerCase() === question.answer.toLowerCase();
    if (isRight) {
      setStatus('correct');
      if (!completedIndexes.includes(currentIdx)) {
        setCompletedIndexes([...completedIndexes, currentIdx]);
      }
      if (currentIdx + 1 === unlockedCount && unlockedCount < QUIZ_QUESTIONS.length) {
        setUnlockedCount(unlockedCount + 1);
      }
    } else {
      setStatus('wrong');
    }
  };

  if (view === 'grid') {
    return (
      <View style={styles.gridContainer}>
        <Text style={[styles.quizTitle, { color: colors.text }]}>Health Challenges</Text>
        <View style={styles.levelsWrapper}>
          {QUIZ_QUESTIONS.map((_, i) => {
            const isLocked = i >= unlockedCount;
            const isDone = completedIndexes.includes(i);
            return (
              <TouchableOpacity
                key={i}
                disabled={isLocked}
                onPress={() => handleStartQuestion(i)}
                style={[
                  styles.levelCircle,
                  { backgroundColor: isLocked ? colors.tabInactive : colors.accent },
                  isDone && { backgroundColor: '#4CAF50' }
                ]}
              >
                <Text style={styles.levelNum}>{isLocked ? '🔒' : i + 1}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.playContainer, { backgroundColor: colors.card }]}>
      {/* HEADER WITH BACK BUTTON */}
      <View style={styles.playHeader}>
        <TouchableOpacity onPress={() => setView('grid')}>
          <Text style={{ color: colors.accent, fontWeight: 'bold' }}>← Dashboard</Text>
        </TouchableOpacity>
        <Text style={{ color: colors.text, opacity: 0.6 }}>Level {currentIdx + 1}</Text>
      </View>

      <Text style={[styles.qText, { color: colors.text }]}>{question.question}</Text>

      {/* Input Types (Multiple Choice or Fill) */}
      {question.type === 'multipleChoice' ? (
        <View style={styles.optionsList}>
          {question.options?.map((opt) => (
            <TouchableOpacity
              key={opt}
              disabled={status === 'correct'}
              onPress={() => setAnswer(opt)}
              style={[
                styles.optBtn,
                { borderColor: colors.accent, backgroundColor: answer === opt ? colors.accent : 'transparent' }
              ]}
            >
              <Text style={{ color: answer === opt ? '#FFF' : colors.text, textAlign: 'center' }}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.accent }]}
          placeholder="Answer..."
          value={answer}
          onChangeText={setAnswer}
          editable={status !== 'correct'}
        />
      )}

      {/* ACTION BUTTONS */}
      <View style={styles.buttonRow}>
        {/* PREVIOUS BUTTON (Only show if not on Level 1) */}
        {currentIdx > 0 && (
          <TouchableOpacity 
            style={[styles.navBtn, { borderColor: colors.accent, borderWidth: 1 }]} 
            onPress={() => handleStartQuestion(currentIdx - 1)}
          >
            <Text style={{ color: colors.accent, fontWeight: 'bold' }}>Prev</Text>
          </TouchableOpacity>
        )}

        {/* SUBMIT / NEXT BUTTON */}
        <View style={{ flex: 1, marginLeft: currentIdx > 0 ? 10 : 0 }}>
          {status !== 'correct' ? (
            <TouchableOpacity style={[styles.mainBtn, { backgroundColor: colors.accent }]} onPress={checkAnswer}>
              <Text style={styles.btnText}>{status === 'wrong' ? 'Retry' : 'Submit'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.mainBtn, { backgroundColor: '#4CAF50' }]} 
              onPress={() => {
                if (currentIdx < QUIZ_QUESTIONS.length - 1) {
                  handleStartQuestion(currentIdx + 1);
                } else {
                  setView('grid');
                }
              }}
            >
              <Text style={styles.btnText}>Next →</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {status === 'correct' && (
        <Text style={styles.successMsg}>🎉 {question.successMessage}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gridContainer: { paddingVertical: 10, alignItems: 'center' },
  quizTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 25 },
  levelsWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, justifyContent: 'center' },
  levelCircle: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  levelNum: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  playContainer: { padding: 20, borderRadius: 20, elevation: 4 },
  playHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  qText: { fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  optionsList: { gap: 10, marginBottom: 20 },
  optBtn: { padding: 15, borderRadius: 12, borderWidth: 1 },
  input: { borderWidth: 1, padding: 15, borderRadius: 12, marginBottom: 20 },
  buttonRow: { flexDirection: 'row', alignItems: 'center' },
  navBtn: { paddingVertical: 15, paddingHorizontal: 20, borderRadius: 12, alignItems: 'center' },
  mainBtn: { paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  successMsg: { color: '#4CAF50', textAlign: 'center', marginTop: 15, fontWeight: '600' },
});