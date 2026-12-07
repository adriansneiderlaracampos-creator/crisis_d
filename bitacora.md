Fallo 1 — Índice desplazado al elegir opción (App.js):

En question.options.map((option, index) => ...) se llama a handleChoose(index + 1) en lugar de handleChoose(index).

Como los arreglos de opciones empiezan en 0 (A = 0, B = 1, C = 2, D = 3) y q.correct usa índices base 0, pulsar la opción A envía 1 y nunca coincide con q.correct === 0 (por ejemplo, en D-N1-P1 la respuesta correcta es View, índice 0).

Fallo 2 — Vidas aumentan al fallar en vez de restar (engine.js):

En chooseAnswer: const lives = Math.max(0, state.lives + (correct ? 0 : 1));.

Cuando la respuesta es incorrecta (correct === false), suma +1 vida en vez de restar -1 (R04).

Fallo 3 — Salto de nivel incorrecto (engine.js):

Al completar las 4 preguntas de un nivel (nextQuestionIndex >= levels[state.levelIndex].questions.length), hace nextLevelIndex += 2; en lugar de nextLevelIndex += 1;.

Desde el nivel 0 (Nivel 1), salta directo al 2 (Nivel 3) omitiendo el Nivel 2 (R02 y R06), y desde el nivel 1 salta al 3 (fuera de rango).

Fallo 4 — Reinicio conserva el levelIndex anterior (engine.js):

En startGame(previous): levelIndex: Math.min(previous?.levelIndex ?? 0, 2).

Si reinicias estando en Nivel 2 (levelIndex === 1) o Nivel 3 (levelIndex === 2), la nueva partida no arranca en Nivel 1 (levelIndex: 0), violando R01 y R08.