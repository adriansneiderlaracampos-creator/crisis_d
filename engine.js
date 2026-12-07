// Motor de reglas de la partida. No utiliza bibliotecas externas.
const MAX_LIVES = 5;
const POINTS_PER_CORRECT = 10;
const COMBO_STEP = 3;
const COMBO_BONUS = 5;
const RECOVERY_COST = 20;

function createInitialState() {
  return {
    phase: 'ready',
    levelIndex: 0,
    questionIndex: 0,
    score: 0,
    lives: MAX_LIVES,
    elapsed: 0,
    history: [],
    lastResult: null,
    streak: 0,
    recoveryUsed: false,
  };
}

function startGame() {
  return {
    ...createInitialState(),
    phase: 'playing',
  };
}

function tick(state) {
  if (state.phase !== 'playing') return state;
  return { ...state, elapsed: state.elapsed + 1 };
}

function currentQuestion(state, levels) {
  if (state.phase !== 'playing') return null;
  return levels[state.levelIndex]?.questions[state.questionIndex] ?? null;
}

function canRecoverLife(state) {
  return (
    state.phase === 'playing' &&
    !state.recoveryUsed &&
    state.score >= RECOVERY_COST &&
    state.lives < MAX_LIVES
  );
}

function recoverLife(state) {
  if (!canRecoverLife(state)) return state;
  return {
    ...state,
    score: state.score - RECOVERY_COST,
    lives: Math.min(MAX_LIVES, state.lives + 1),
    recoveryUsed: true,
  };
}

function chooseAnswer(state, selectedIndex, levels) {
  if (state.phase !== 'playing') return state;
  const q = currentQuestion(state, levels);
  if (!q) return state;

  const correct = selectedIndex === q.correct;
  const streak = correct ? state.streak + 1 : 0;
  const comboBonus = correct && streak > 0 && streak % COMBO_STEP === 0 ? COMBO_BONUS : 0;
  const score = state.score + (correct ? POINTS_PER_CORRECT : 0) + comboBonus;
  const lives = Math.max(0, state.lives + (correct ? 0 : -1));

  const history = [
    ...state.history,
    {
      questionId: q.id,
      questionText: q.text,
      level: state.levelIndex + 1,
      choice: selectedIndex,
      choiceLabel: String.fromCharCode(65 + selectedIndex),
      optionText: q.options[selectedIndex] ?? '',
      correct,
      bonus: comboBonus,
      scoreAfter: score,
    },
  ];

  const result = {
    ...state,
    score,
    lives,
    history,
    streak,
    lastResult: correct ? 'correct' : 'incorrect',
  };

  if (lives === 0) {
    return { ...result, phase: 'lost' };
  }

  let nextLevelIndex = state.levelIndex;
  let nextQuestionIndex = state.questionIndex + 1;

  if (nextQuestionIndex >= levels[state.levelIndex].questions.length) {
    nextLevelIndex += 1;
    nextQuestionIndex = 0;
  }

  if (nextLevelIndex >= levels.length) {
    return {
      ...result,
      phase: 'won',
      levelIndex: state.levelIndex,
      questionIndex: state.questionIndex,
    };
  }

  return {
    ...result,
    levelIndex: nextLevelIndex,
    questionIndex: nextQuestionIndex,
  };
}

module.exports = {
  MAX_LIVES,
  POINTS_PER_CORRECT,
  COMBO_STEP,
  COMBO_BONUS,
  RECOVERY_COST,
  createInitialState,
  startGame,
  tick,
  currentQuestion,
  canRecoverLife,
  recoverLife,
  chooseAnswer,
};