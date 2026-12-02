// The screenshot scenes behind ?shot=start|play|end. Each one is a real game state —
// the same state the game builds while playing, with its chain, score and clock filled
// in — so the frame is what a round really looks like, and the same seed always gives
// the same frame.
import { pointsFor } from './rules.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** A chain every step of which changes exactly one letter (checked in rules tests). */
const PLAY_CHAIN = ['cat', 'cot', 'coat', 'boat', 'goat', 'gloat', 'float'];
const END_CHAIN = [...PLAY_CHAIN, 'flat', 'flats', 'slats', 'slate'];

/** The score a chain earns, morph by morph, the way the game scores it. */
function chainScore(chain) {
  let score = 0;
  for (let i = 1; i < chain.length; i += 1) {
    score += pointsFor(chain[i], i - 1);
  }
  return score;
}

function fillChain(state, chain, timeLeft, feedback) {
  state.chain = [...chain];
  state.used = new Set(chain);
  state.current = chain[chain.length - 1];
  state.score = chainScore(chain);
  state.streak = chain.length - 1;
  state.timeLeft = timeLeft;
  state.feedback = feedback;
  state.feedbackKind = 'good';
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, state, doc) {
  state.guess = '';
  if (name === 'play') {
    fillChain(state, PLAY_CHAIN, 47, 'FLOAT ✓ +81 · streak 6 — one letter at a time!');
    state.guess = 'flat';
    doc.getElementById('guess').value = 'flat';
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    fillChain(state, END_CHAIN, 0, "Time's up!");
    state.best = Math.max(state.best, state.score);
    return SCREEN_OVER;
  }
  state.chain = ['cat'];
  state.used = new Set(['cat']);
  state.current = 'cat';
  state.score = 0;
  state.streak = 0;
  state.timeLeft = 90;
  state.feedback = 'Change one letter to make a new word. Press Start when you are ready.';
  state.feedbackKind = 'info';
  return SCREEN_TITLE;
}
