import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  StatusBar,
  StyleSheet,
} from 'react-native';

const { BRAND, LEVELS } = require('./data');
const {
  MAX_LIVES,
  createInitialState,
  startGame,
  tick,
  currentQuestion,
  canRecoverLife,
  recoverLife,
  chooseAnswer,
} = require('./engine');

function Scoreboard({ score, lives, elapsed }) {
  return (
    <View style={styles.scoreboard}>
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>PUNTOS</Text>
        <Text style={styles.metricValue}>{score}</Text>
      </View>
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>VIDAS</Text>
        <Text style={styles.metricValue}>{lives}</Text>
      </View>
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>TIEMPO</Text>
        <Text style={styles.metricValue}>{elapsed}s</Text>
      </View>
    </View>
  );
}

function HistoryList({ history, totalQuestions, prefixKey }) {
  if (history.length === 0) return null;

  return (
    <View style={styles.historyBox}>
      <Text style={styles.historyTitle}>
        Historial ({history.length}/{totalQuestions})
      </Text>
      {history.map((entry, index) => (
        <View key={`${prefixKey}-${entry.questionId}-${index}`} style={styles.historyEntry}>
          <Text
            style={[
              styles.historyItem,
              entry.correct ? styles.historyOk : styles.historyFail,
            ]}
          >
            Nivel {entry.level} · {entry.questionId} · Opción {entry.choiceLabel}:{' '}
            {entry.correct ? 'Acierto' : 'Fallo'}
            {entry.bonus > 0 ? ` (+${entry.bonus} combo)` : ''}
          </Text>
          <Text style={styles.historyQuestion}>
            Pregunta: {entry.questionText}
          </Text>
          <Text style={styles.historyAnswer}>
            Tu respuesta: {entry.choiceLabel}) {entry.optionText}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function App() {
  const [game, setGame] = useState(createInitialState);

  useEffect(() => {
    if (game.phase !== 'playing') return;
    const intervalId = setInterval(() => {
      setGame((current) => tick(current));
    }, 1000);
    return () => clearInterval(intervalId);
  }, [game.phase]);

  const totalQuestions = LEVELS.reduce((acc, lvl) => acc + lvl.questions.length, 0);
  const activeQuestion = currentQuestion(game, LEVELS);
  const hits = game.history.filter((item) => item.correct).length;
  const misses = game.history.filter((item) => !item.correct).length;
  const pendingQuestions = Math.max(0, totalQuestions - game.history.length);
  const canUseRecovery = canRecoverLife(game);

  const onSelectOption = (optionIdx) => {
    setGame((current) => chooseAnswer(current, optionIdx, LEVELS));
  };

  const onResetGame = () => {
    setGame(startGame());
  };

  const onUseRecovery = () => {
    setGame((current) => recoverLife(current));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>{BRAND.tagline}</Text>
          <Text style={styles.title}>{BRAND.title}</Text>
          <Text style={styles.subtitle}>{BRAND.subtitle}</Text>
        </View>

        <Scoreboard score={game.score} lives={game.lives} elapsed={game.elapsed} />

        {game.phase === 'ready' && (
          <View style={styles.panel}>
            <Text style={styles.section}>SISTEMA EN EMERGENCIA</Text>
            <Text style={styles.body}>{BRAND.intro}</Text>
            <Text style={styles.body}>
              3 niveles · {totalQuestions} decisiones · {MAX_LIVES} vidas iniciales.
            </Text>
            <Pressable style={styles.primaryButton} onPress={onResetGame}>
              <Text style={styles.primaryText}>INICIAR RESCATE</Text>
            </Pressable>
          </View>
        )}

        {game.phase === 'playing' && activeQuestion && (
          <View style={styles.panel}>
            <Text style={styles.section}>
              NIVEL {game.levelIndex + 1} · {LEVELS[game.levelIndex].name}
            </Text>
            <Text style={styles.progress}>
              Pregunta {game.questionIndex + 1} de {LEVELS[game.levelIndex].questions.length}
            </Text>
            <Text style={styles.question}>{activeQuestion.text}</Text>

            <View style={styles.options}>
              {activeQuestion.options.map((option, idx) => (
                <Pressable
                  key={`${activeQuestion.id}-${idx}`}
                  style={styles.optionButton}
                  onPress={() => onSelectOption(idx)}
                >
                  <Text style={styles.optionIndex}>{String.fromCharCode(65 + idx)}</Text>
                  <Text style={styles.optionText}>{option}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.hint}>
              Respuestas registradas: {game.history.length}/{totalQuestions}
            </Text>
            <Text style={styles.hint}>
              Aciertos: {hits} · Fallos: {misses} · Faltan: {pendingQuestions}
            </Text>
            <Text style={styles.hint}>
              Combo / racha de aciertos: {game.streak}
            </Text>

            <HistoryList
              history={game.history}
              totalQuestions={totalQuestions}
              prefixKey="play"
            />

            <Pressable
              style={[styles.secondaryButton, !canUseRecovery && styles.disabled]}
              disabled={!canUseRecovery}
              onPress={onUseRecovery}
            >
              <Text style={styles.secondaryText}>
                {game.recoveryUsed ? 'Recuperar 1 vida (ya usado)' : 'Recuperar 1 vida'}
              </Text>
            </Pressable>

            <Pressable style={styles.minorButton} onPress={onResetGame}>
              <Text style={styles.minorText}>Reiniciar partida</Text>
            </Pressable>
          </View>
        )}

        {(game.phase === 'won' || game.phase === 'lost') && (
          <View style={styles.panel}>
            <Text style={styles.section}>
              {game.phase === 'won' ? 'MISIÓN COMPLETADA' : 'MISIÓN INTERRUMPIDA'}
            </Text>
            <Text style={styles.question}>
              {game.phase === 'won' ? 'Recuperaste el sistema.' : 'Se agotaron tus vidas.'}
            </Text>
            <Text style={styles.body}>Respuestas: {game.history.length}/{totalQuestions}</Text>
            <Text style={styles.body}>Aciertos: {hits}</Text>
            <Text style={styles.body}>Fallos: {misses}</Text>
            <Text style={styles.body}>Preguntas faltantes: {pendingQuestions}</Text>
            <Text style={styles.body}>Puntos finales: {game.score}</Text>
            <Text style={styles.body}>Tiempo total: {game.elapsed} segundos</Text>

            <HistoryList
              history={game.history}
              totalQuestions={totalQuestions}
              prefixKey="summary"
            />

            <Pressable style={styles.primaryButton} onPress={onResetGame}>
              <Text style={styles.primaryText}>VOLVER A JUGAR</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.footer}>CÓDIGO EN CRISIS · DESAFÍO INDIVIDUAL</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.dark },
  page: { padding: 18, paddingBottom: 36 },
  header: { marginTop: 12, marginBottom: 20 },
  eyebrow: { color: BRAND.accent, fontSize: 11, letterSpacing: 2, fontWeight: '800', marginBottom: 8 },
  title: { color: '#ffffff', fontSize: 32, fontWeight: '900', letterSpacing: 1 },
  subtitle: { color: '#cad4df', fontSize: 15, marginTop: 5 },
  scoreboard: { flexDirection: 'row', gap: 9, marginBottom: 18 },
  metric: { backgroundColor: '#ffffff12', borderRadius: 12, padding: 13, flex: 1 },
  metricLabel: { color: '#a3b1c2', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  metricValue: { color: '#ffffff', fontWeight: '900', fontSize: 23, marginTop: 5 },
  panel: { backgroundColor: '#ffffff', borderRadius: 18, padding: 20, gap: 10 },
  section: { color: BRAND.accent, letterSpacing: 1, fontWeight: '900', fontSize: 12 },
  body: { color: '#344356', fontSize: 15, lineHeight: 22 },
  progress: { color: '#627387', fontSize: 13 },
  question: { color: '#1f2b39', fontSize: 22, fontWeight: '800', marginTop: 6, marginBottom: 6, lineHeight: 30 },
  options: { gap: 10 },
  optionButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f4f7fa',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e4eaf0',
  },
  optionIndex: { width: 33, color: BRAND.accent, fontWeight: '900', fontSize: 16 },
  optionText: { color: '#243346', fontSize: 14, flex: 1, lineHeight: 20 },
  hint: { color: '#6a7b8c', fontSize: 12 },
  historyBox: {
    marginTop: 6,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#f4f7fa',
    gap: 8,
  },
  historyTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1f2b39',
    marginBottom: 2,
  },
  historyEntry: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 6,
    gap: 2,
  },
  historyItem: {
    fontSize: 12,
    fontWeight: '700',
  },
  historyQuestion: {
    fontSize: 12,
    color: '#1f2b39',
    fontWeight: '600',
  },
  historyAnswer: {
    fontSize: 12,
    color: '#475569',
  },
  historyOk: {
    color: '#15803d',
  },
  historyFail: {
    color: '#b91c1c',
  },
  primaryButton: {
    backgroundColor: BRAND.accent,
    minHeight: 50,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
    padding: 9,
  },
  primaryText: { color: '#ffffff', fontWeight: '900', fontSize: 14 },
  secondaryButton: {
    borderColor: BRAND.accent,
    borderWidth: 1,
    padding: 13,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryText: { color: BRAND.dark, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  disabled: { opacity: 0.4 },
  minorButton: { marginTop: 2, alignSelf: 'center', paddingVertical: 8 },
  minorText: { color: '#6c7d8e', fontSize: 12, textDecorationLine: 'underline' },
  footer: { color: '#8495a8', fontSize: 10, marginTop: 20, textAlign: 'center', letterSpacing: 1 },
});