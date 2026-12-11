const grid = document.getElementById('numberGrid');
const count = document.getElementById('selectionCount');
const progress = document.getElementById('progressBar');
const slots = document.getElementById('selectedSlots');
const drawButton = document.getElementById('drawBtn');
const clearButton = document.getElementById('clearBtn');
const quickPickButton = document.getElementById('quickPickBtn');
const waitingState = document.getElementById('waitingState');
const drawResult = document.getElementById('drawResult');
const winningNumbers = document.getElementById('winningNumbers');
const matchCount = document.getElementById('matchCount');
const matchMessage = document.getElementById('matchMessage');
const toast = document.getElementById('toast');

let selected = [];
let drawn = false;
let winners = [];

for (let number = 1; number <= 36; number++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'number-button';
  button.textContent = number;
  button.dataset.number = number;
  button.addEventListener('click', () => toggleNumber(number));
  grid.appendChild(button);
}

for (let i = 0; i < 6; i++) {
  const slot = document.createElement('div');
  slot.className = 'selected-slot';
  slot.textContent = i + 1;
  slots.appendChild(slot);
}

function toggleNumber(number) {
  if (drawn) resetDraw(false);

  if (selected.includes(number)) {
    selected = selected.filter(item => item !== number);
  } else if (selected.length < 6) {
    selected.push(number);
  } else {
    showToast('You have already selected 6 numbers');
  }
  render();
}

function render() {
  count.textContent = selected.length;
  progress.style.width = `${(selected.length / 6) * 100}%`;
  drawButton.disabled = selected.length !== 6;

  document.querySelectorAll('.number-button').forEach(button => {
    const number = Number(button.dataset.number);
    button.classList.toggle('selected', selected.includes(number));
  });

  [...slots.children].forEach((slot, index) => {
    slot.textContent = selected[index] ?? index + 1;
    slot.classList.toggle('filled', index < selected.length);
  });
}

function quickPick() {
  if (drawn) resetDraw(false);
  const pool = Array.from({ length: 36 }, (_, index) => index + 1);
  selected = [];
  while (selected.length < 6) {
    const index = Math.floor(Math.random() * pool.length);
    selected.push(pool.splice(index, 1)[0]);
  }
  render();
  showToast('Six lucky numbers picked');
}

function clearSelection() {
  if (drawn) resetDraw(false);
  selected = [];
  render();
}

function randomNumbers() {
  const pool = Array.from({ length: 36 }, (_, index) => index + 1);
  const result = [];
  while (result.length < 6) {
    const index = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(index, 1)[0]);
  }
  return result;
}

function drawNumbers() {
  if (selected.length !== 6) return;
  winners = randomNumbers();
  drawn = true;

  const matches = new Set(selected.filter(number => winners.includes(number)));
  waitingState.classList.add('hidden');
  drawResult.classList.remove('hidden');

  winningNumbers.innerHTML = '';
  winners.forEach(number => {
    const ball = document.createElement('div');
    ball.className = `winning-number ${matches.has(number) ? 'match' : ''}`;
    ball.textContent = number;
    winningNumbers.appendChild(ball);
  });

  document.querySelectorAll('.number-button').forEach(button => {
    const number = Number(button.dataset.number);
    button.classList.toggle('winner', winners.includes(number));
    button.classList.toggle('matched', matches.has(number));
  });

  matchCount.textContent = `${matches.size} ${matches.size === 1 ? 'match' : 'matches'}`;
  if (matches.size === 6) matchMessage.textContent = '🎉 Jackpot! You matched all 6!';
  else if (matches.size >= 4) matchMessage.textContent = 'Great job — you won a prize!';
  else if (matches.size >= 1) matchMessage.textContent = 'You matched some numbers';
  else matchMessage.textContent = 'No luck this time';

  drawButton.innerHTML = '<span>Play again</span><b>↻</b>';
  drawButton.disabled = false;
}

function resetDraw(clearSelectionToo = true) {
  drawn = false;
  winners = [];
  if (clearSelectionToo) selected = [];
  waitingState.classList.remove('hidden');
  drawResult.classList.add('hidden');
  drawButton.innerHTML = '<span>Draw numbers</span><b>→</b>';

  document.querySelectorAll('.number-button').forEach(button => {
    button.classList.remove('winner', 'matched');
  });
  render();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}

quickPickButton.addEventListener('click', quickPick);
clearButton.addEventListener('click', clearSelection);
drawButton.addEventListener('click', () => {
  if (drawn) resetDraw(true);
  else drawNumbers();
});

document.getElementById('soundToggle').addEventListener('click', event => {
  event.currentTarget.textContent = event.currentTarget.textContent === '♪' ? '♩' : '♪';
  showToast(event.currentTarget.textContent === '♪' ? 'Sound off' : 'Sound on');
});

render();
