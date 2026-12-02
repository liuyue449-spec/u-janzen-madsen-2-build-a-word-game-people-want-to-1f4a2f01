// Keyboard and buttons: typing goes to the guess box, Enter morphs, H asks for a
// hint, and the overlay button starts or restarts the round.

export const ACTION_MORPH = 1;
export const ACTION_HINT = 2;
export const ACTION_START = 4;

export function createInput(doc) {
  const guess = doc.getElementById('guess');
  const form = doc.getElementById('guessForm');
  const hintBtn = doc.getElementById('hintBtn');
  const newBtn = doc.getElementById('newBtn');
  const overlayBtn = doc.getElementById('overlayBtn');

  let queued = 0;
  let typed = '';

  function readGuess() {
    return guess.value;
  }

  function clearGuess() {
    guess.value = '';
    typed = '';
  }

  function focusGuess() {
    guess.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    queued |= ACTION_MORPH;
  });
  hintBtn.addEventListener('click', () => {
    queued |= ACTION_HINT;
  });
  newBtn.addEventListener('click', () => {
    queued |= ACTION_START;
  });
  overlayBtn.addEventListener('click', () => {
    queued |= ACTION_START;
  });
  guess.addEventListener('input', () => {
    typed = guess.value.toLowerCase().replace(/[^a-z]/g, '');
    if (guess.value !== typed) guess.value = typed;
  });
  doc.addEventListener('keydown', (event) => {
    if (event.key === 'h' || event.key === 'H') {
      if (doc.activeElement !== guess) queued |= ACTION_HINT;
    }
  });

  function takeActions() {
    const actions = queued;
    queued = 0;
    return actions;
  }

  return { takeActions, readGuess, clearGuess, focusGuess };
}
