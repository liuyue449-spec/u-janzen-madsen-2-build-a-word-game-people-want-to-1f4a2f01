// Boot and the one loop: the clock ticks while a round runs, input is read every
// frame, and the renderer paints what is there. The game moves between three screens:
// title, play and game over.
//
// ?seed=N fixes the starting word. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, ROUND_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { WORDS, START_WORDS } from './words.js';
import { findHint, hintCost, judgeGuess, pointsFor } from './rules.js';
import { ACTION_HINT, ACTION_MORPH, ACTION_START, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const random = createRandom(seed);

const state = {
  screen: SCREEN_TITLE,
  current: 'cat',
  chain: ['cat'],
  used: new Set(['cat']),
  score: 0,
  streak: 0,
  best: 0,
  timeLeft: ROUND_SECONDS,
  feedback: '',
  feedbackKind: 'info',
  guess: '',
};

const renderer = createRenderer(document);
const input = createInput(document);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function pickStartWord() {
  return START_WORDS[Math.floor(random() * START_WORDS.length)];
}

function startGame() {
  state.current = pickStartWord();
  state.chain = [state.current];
  state.used = new Set([state.current]);
  state.score = 0;
  state.streak = 0;
  state.timeLeft = ROUND_SECONDS;
  state.feedback = `Start from ${state.current.toUpperCase()} — change one letter to make a new word.`;
  state.feedbackKind = 'info';
  state.guess = '';
  state.screen = SCREEN_PLAY;
  input.clearGuess();
  input.focusGuess();
}

function endGame() {
  state.timeLeft = 0;
  state.screen = SCREEN_OVER;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
}

function submitGuess() {
  const word = input.readGuess();
  const verdict = judgeGuess(word, state.current, state.used, WORDS);
  if (!verdict.ok) {
    state.streak = 0;
    state.feedback = verdict.reason;
    state.feedbackKind = 'bad';
    input.clearGuess();
    state.guess = '';
    renderer.draw(state);
    return;
  }
  const clean = word.trim().toLowerCase();
  const points = pointsFor(clean, state.streak);
  state.score += points;
  state.streak += 1;
  state.chain.push(clean);
  state.used.add(clean);
  state.current = clean;
  state.feedback = `${clean.toUpperCase()} ✓ +${points} · streak ${state.streak} — one letter at a time!`;
  state.feedbackKind = 'good';
  input.clearGuess();
  state.guess = '';
  renderer.draw(state);
}

function askHint() {
  const hint = findHint(state.current, state.used, WORDS, random);
  if (hint === null) {
    state.feedback = 'No morph left from here — try a different word first.';
    state.feedbackKind = 'bad';
    renderer.draw(state);
    return;
  }
  const cost = hintCost(state.score);
  state.score -= cost;
  state.feedback = `Hint: try ${hint.toUpperCase()} (−${cost} points). Type it to morph.`;
  state.feedbackKind = 'info';
  input.focusGuess();
  renderer.draw(state);
}

function runShot(name) {
  state.best = Math.max(readBest(), name === 'start' ? 120 : 0);
  state.screen = stageShot(name, state, document);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  state.best = readBest();
  state.feedback = 'Change one letter to make a new word. Press Start when you are ready.';
  let last = performance.now();

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_START) {
      // Starts from the title or game-over overlay, restarts mid-round from New game.
      startGame();
      renderer.draw(state);
      last = performance.now();
    } else if (state.screen === SCREEN_PLAY) {
      if (actions & ACTION_MORPH) submitGuess();
      if (actions & ACTION_HINT) askHint();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions();
    if (state.screen === SCREEN_PLAY) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) endGame();
    }
    state.guess = input.readGuess().toLowerCase().replace(/[^a-z]/g, '');
    renderer.draw(state);
  }

  renderer.draw(state);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
