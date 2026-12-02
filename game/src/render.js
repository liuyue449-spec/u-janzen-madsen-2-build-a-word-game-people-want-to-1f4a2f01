// Paints the game into the page's DOM: letter tiles, the chain, the clock, the score
// and the title / game-over overlays. The page is plain HTML, so every word the game
// shows is real text a screenshot can read.
import { PALETTE, ROUND_SECONDS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function el(doc, id) {
  return doc.getElementById(id);
}

/** One letter tile; `tone` is 'current', 'same', 'changed' or 'extra'. */
function tile(doc, ch, tone) {
  const span = doc.createElement('span');
  span.className = `tile tile-${tone}`;
  span.textContent = ch.toUpperCase();
  return span;
}

/** The guess preview: each typed letter green where it matches the current word in place, amber elsewhere. */
function previewTiles(doc, guess, current) {
  const box = el(doc, 'preview');
  box.replaceChildren();
  if (guess.length === 0) {
    box.textContent = 'Type a word — green letters already match, amber letters change.';
    box.className = 'preview-hint';
    return;
  }
  box.className = 'preview-tiles';
  for (let i = 0; i < guess.length; i += 1) {
    const tone = i < current.length && guess[i] === current[i] ? 'same' : 'changed';
    box.appendChild(tile(doc, guess[i], tone));
  }
}

export function createRenderer(doc) {
  const overlay = el(doc, 'overlay');
  const overlayTitle = el(doc, 'overlayTitle');
  const overlayBody = el(doc, 'overlayBody');
  const overlayBtn = el(doc, 'overlayBtn');

  function drawHud(state) {
    el(doc, 'score').textContent = String(state.score);
    el(doc, 'chainCount').textContent = String(state.chain.length - 1);
    el(doc, 'streak').textContent = String(state.streak);
    el(doc, 'best').textContent = String(state.best);
    const left = Math.max(0, state.timeLeft);
    el(doc, 'timerText').textContent = `${Math.ceil(left)}s`;
    const fill = el(doc, 'timerFill');
    fill.style.width = `${(left / ROUND_SECONDS) * 100}%`;
    fill.style.background = left <= 10 ? PALETTE.warn : PALETTE.current;
  }

  function drawBoard(state) {
    const word = el(doc, 'currentWord');
    word.replaceChildren();
    for (const ch of state.current) word.appendChild(tile(doc, ch, 'current'));
    const feedback = el(doc, 'feedback');
    feedback.textContent = state.feedback;
    feedback.className = `feedback feedback-${state.feedbackKind}`;
    previewTiles(doc, state.guess, state.current);
    const chain = el(doc, 'chain');
    chain.replaceChildren();
    state.chain.forEach((word, index) => {
      if (index > 0) {
        const arrow = doc.createElement('span');
        arrow.className = 'chain-arrow';
        arrow.textContent = '→';
        chain.appendChild(arrow);
      }
      const chip = doc.createElement('span');
      chip.className = `chain-chip${index === state.chain.length - 1 ? ' chain-chip-current' : ''}`;
      chip.textContent = word.toUpperCase();
      chain.appendChild(chip);
    });
    el(doc, 'hintBtn').disabled = state.screen !== SCREEN_PLAY;
    el(doc, 'guess').disabled = state.screen !== SCREEN_PLAY;
    el(doc, 'morphBtn').disabled = state.screen !== SCREEN_PLAY;
  }

  function showTitle(state) {
    overlay.hidden = false;
    overlayTitle.textContent = 'MORPH';
    overlayBody.innerHTML =
      '<p class="overlay-tag">One letter at a time.</p>' +
      '<p>Start from a word. Every move, change <b>exactly one letter</b> — swap one, add one, or drop one — to make a new real word. ' +
      'How long a chain can you grow in 90 seconds?</p>' +
      '<p>Longer words and rare letters (J, Q, X, Z) score more. Chain morphs without a miss and each one pays 10% extra. ' +
      `Best score so far: <b>${state.best}</b>.</p>`;
    overlayBtn.textContent = '▶ Start playing';
  }

  function showOver(state) {
    overlay.hidden = false;
    const longest = state.chain.reduce((a, b) => (b.length > a.length ? b : a), state.chain[0]);
    overlayTitle.textContent = "Time's up!";
    overlayBody.innerHTML =
      `<p class="overlay-score">Score <b>${state.score}</b> · chain of <b>${state.chain.length - 1}</b> morphs</p>` +
      `<p>Longest word: <b>${longest.toUpperCase()}</b> · best score: <b>${state.best}</b></p>` +
      `<p class="overlay-chain">${state.chain.map((w) => w.toUpperCase()).join(' → ')}</p>`;
    overlayBtn.textContent = '↻ Play again';
  }

  function draw(state) {
    drawHud(state);
    drawBoard(state);
    if (state.screen === SCREEN_TITLE) showTitle(state);
    else if (state.screen === SCREEN_OVER) showOver(state);
    else overlay.hidden = true;
  }

  return { draw, overlayBtn };
}
