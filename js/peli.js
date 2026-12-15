const gameSizeSelect = document.getElementById("game-size");
const movesCountEl = document.getElementById("moves-count");
const timerEl = document.getElementById("timer");
const gameBoard = document.getElementById("game-board");
const restartButton = document.getElementById("restart-button");
const gameMessage = document.getElementById("game-message");

// 18 kuvaketta riittää suurimpaan 6x6-pelialueeseen (18 paria)
const symbols = [
  "🍎", "🍌", "🍇", "🍓", "🍒", "🥝",
  "🍍", "🍑", "🍉", "🍋", "🥥", "🍐",
  "🍊", "🫐", "🥭", "🍈", "🍅", "🥑"
];

let flippedCards = [];
let matchedPairs = 0;
let totalPairs = 0;
let moves = 0;
let seconds = 0;
let timerInterval = null;
let boardLocked = false;

function parseBoardSize(value) {
  const parts = value.toLowerCase().split(/[x×]/).map(Number);
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
    return { rows: parts[0], cols: parts[1] };
  }
  return { rows: 4, cols: 4 };
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startTimer() {
  if (timerInterval !== null) return;
  timerInterval = setInterval(() => {
    seconds += 1;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function createCardElement(symbol) {
  const card = document.createElement("div");
  card.classList.add("memory-card");
  card.dataset.symbol = symbol;

  const inner = document.createElement("div");
  inner.classList.add("card-inner");

  const front = document.createElement("div");
  front.classList.add("card-front");
  front.textContent = symbol;

  const back = document.createElement("div");
  back.classList.add("card-back");
  back.textContent = "?";

  inner.append(front, back);
  card.append(inner);

  card.addEventListener("click", () => handleCardClick(card));
  return card;
}

function handleCardClick(card) {
  if (
    boardLocked ||
    card.classList.contains("flipped") ||
    card.classList.contains("matched")
  ) {
    return;
  }

  startTimer();
  card.classList.add("flipped");
  flippedCards.push(card);

  moves += 1;
  movesCountEl.textContent = moves;

  if (flippedCards.length === 2) {
    checkForMatch();
  }
}

function checkForMatch() {
  const [firstCard, secondCard] = flippedCards;
  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    flippedCards = [];
    matchedPairs += 1;

    if (matchedPairs === totalPairs) {
      stopTimer();
      gameMessage.textContent = `Voitit pelin! Napautuksia: ${moves}, aika: ${formatTime(seconds)}.`;
    }
  } else {
    boardLocked = true;
    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      flippedCards = [];
      boardLocked = false;
    }, 800);
  }
}

function initGame() {
  stopTimer();
  seconds = 0;
  moves = 0;
  matchedPairs = 0;
  flippedCards = [];
  boardLocked = false;

  movesCountEl.textContent = "0";
  timerEl.textContent = formatTime(0);
  gameMessage.textContent = "";
  gameBoard.innerHTML = "";

  const { rows, cols } = parseBoardSize(gameSizeSelect.value);
  totalPairs = (rows * cols) / 2;

  gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  const selectedSymbols = symbols.slice(0, totalPairs);
  const deck = shuffle([...selectedSymbols, ...selectedSymbols]);

  deck.forEach((symbol) => {
    gameBoard.append(createCardElement(symbol));
  });
}

gameSizeSelect.addEventListener("change", initGame);
restartButton.addEventListener("click", initGame);

initGame();
