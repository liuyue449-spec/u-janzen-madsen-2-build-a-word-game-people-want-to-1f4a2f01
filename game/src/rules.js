// The one rule of MORPH, and the points behind it: a morph changes exactly one letter
// of the current word — swap one letter, add one letter, or drop one letter — and lands
// on a word in the list that the chain has not used yet.
import { HINT_COST, LETTER_BONUS, MAX_WORD, MIN_WORD, POINTS_PER_LETTER, STREAK_STEP } from './config.js';

/**
 * How `next` differs from `current`: 'same', 'swap' (one letter changed),
 * 'insert' (one letter added), 'delete' (one letter dropped), or null when the
 * change is bigger than one letter.
 */
export function editKind(current, next) {
  if (current === next) return 'same';
  if (current.length === next.length) {
    let diffs = 0;
    for (let i = 0; i < current.length; i += 1) {
      if (current[i] !== next[i]) diffs += 1;
    }
    return diffs === 1 ? 'swap' : null;
  }
  if (Math.abs(current.length - next.length) !== 1) return null;
  const short = current.length < next.length ? current : next;
  const long = current.length < next.length ? next : current;
  let i = 0;
  let j = 0;
  let skipped = 0;
  while (i < short.length && j < long.length) {
    if (short[i] === long[j]) {
      i += 1;
      j += 1;
    } else {
      skipped += 1;
      j += 1;
    }
  }
  if (skipped > 1) return null;
  return current.length < next.length ? 'insert' : 'delete';
}

/** Count how many letters change between two same-length words (for feedback). */
export function letterDiffs(current, next) {
  let diffs = 0;
  const n = Math.min(current.length, next.length);
  for (let i = 0; i < n; i += 1) {
    if (current[i] !== next[i]) diffs += 1;
  }
  return diffs + Math.abs(current.length - next.length);
}

/**
 * Judge a typed guess. Returns { ok: true, kind } or { ok: false, reason } where
 * reason is the exact line the player sees.
 */
export function judgeGuess(guess, current, used, words) {
  const word = guess.trim().toLowerCase();
  if (word.length === 0) return { ok: false, reason: 'Type a word first.' };
  if (!/^[a-z]+$/.test(word)) return { ok: false, reason: 'Letters only — no numbers or spaces.' };
  if (word.length < MIN_WORD || word.length > MAX_WORD) {
    return { ok: false, reason: `Words are ${MIN_WORD} to ${MAX_WORD} letters long.` };
  }
  if (word === current) return { ok: false, reason: 'That is the same word — morph it!' };
  if (used.has(word)) return { ok: false, reason: `${word.toUpperCase()} is already in your chain.` };
  if (!words.has(word)) return { ok: false, reason: `${word.toUpperCase()} is not in the word list.` };
  const kind = editKind(current, word);
  if (kind === null) {
    const n = letterDiffs(current, word);
    return { ok: false, reason: `That changes ${n} letters — change just one.` };
  }
  return { ok: true, kind };
}

/** Points for morphing into `word` with `streak` good morphs already behind it. */
export function pointsFor(word, streak) {
  let base = POINTS_PER_LETTER * word.length;
  for (const ch of word) base += LETTER_BONUS[ch] ?? 0;
  return Math.round(base * (1 + STREAK_STEP * streak));
}

/** The cost of a hint, never taking the score below zero. */
export function hintCost(score) {
  return Math.min(HINT_COST, score);
}

/**
 * One word the player could morph to next, picked at random from the legal moves
 * (a word in the list, one letter away, not used yet), or null when the chain is stuck.
 */
export function findHint(current, used, words, random) {
  const moves = [];
  for (const word of words) {
    if (used.has(word)) continue;
    if (editKind(current, word) !== null) moves.push(word);
  }
  if (moves.length === 0) return null;
  return moves[Math.floor(random() * moves.length)];
}
