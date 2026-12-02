// Every tuning number and colour in one place. The board is a fixed-width page that
// fits a 1280x720 desktop window; nothing below depends on the screen size.

/** Seconds on the clock for one round. */
export const ROUND_SECONDS = 90;

/** Words must be this long; the list only holds 3 to 7 letters. */
export const MIN_WORD = 3;
export const MAX_WORD = 7;

/** Points for a morph: 10 per letter of the new word, plus a bonus per rare letter. */
export const POINTS_PER_LETTER = 10;

/** Each streak level adds 10% to the next morph's points. */
export const STREAK_STEP = 0.1;

/** Points a hint costs; the score never drops below zero. */
export const HINT_COST = 15;

/** Letter bonuses, Scrabble-style: rare letters pay more. */
export const LETTER_BONUS = {
  j: 8, q: 10, x: 8, z: 10,
  k: 5, f: 4, h: 4, v: 4, w: 4, y: 4,
  b: 3, c: 3, m: 3, p: 3,
};

export const PALETTE = {
  backdrop: '#14201d',
  panel: '#f7f1e3',
  panelEdge: '#e3d9bd',
  ink: '#22312c',
  muted: '#6b7a72',
  accent: '#e07840',
  accentDark: '#b85a28',
  good: '#2e7d4f',
  warn: '#b3541e',
  tile: '#ffffff',
  tileEdge: '#d8cdb2',
  current: '#1f6f5c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'morph.best';
