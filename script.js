const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("bestScore");
const messageEl = document.getElementById("message");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const tileCount = 21;
const tileSize = canvas.width / tileCount;
const tickSpeed = 115;

let snake;
let food;
let direction;
let nextDirection;
let score;
let bestScore = Number(localStorage.getItem("snakeBestScore")) || 0;
let gameTimer = null;
let isRunning = false;
let isGameOver = false;

const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = directions.right;
  nextDirection = directions.right;
  score = 0;
  isGameOver = false;
  updateScore();
  placeFood();
  draw();
  showMessage("Ready?", "Press Start or use an arrow key.");
}

function startGame() {
  if (isRunning || isGameOver) {
    return;
  }

  isRunning = true;
  hideMessage();
  gameTimer = window.setInterval(gameLoop, tickSpeed);
}

function pauseGame() {
  if (!isRunning) {
    return;
  }

  window.clearInterval(gameTimer);
  gameTimer = null;
  isRunning = false;
  showMessage("Paused", "Press Start to keep playing.");
}

function restartGame() {
  window.clearInterval(gameTimer);
  gameTimer = null;
  isRunning = false;
  resetGame();
}

function gameLoop() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (hasCollision(head)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    updateScore();
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function hasCollision(head) {
  const hitWall = head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSnake = snake.some((part) => part.x === head.x && part.y === head.y);
  return hitWall || hitSnake;
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake.some((part) => part.x === food.x && part.y === food.y));
}

function draw() {
  ctx.fillStyle = "#eef5ea";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawSnake();
}

function drawGrid() {
  ctx.strokeStyle = "#dfe8da";
  ctx.lineWidth = 1;

  for (let i = 1; i < tileCount; i += 1) {
    const position = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#1f7a32" : "#2f9e44";
    drawRoundedTile(part.x, part.y, 5);
  });
}

function drawFood() {
  ctx.fillStyle = "#e84f3d";
  drawRoundedTile(food.x, food.y, 10);
}

function drawRoundedTile(x, y, radius) {
  const padding = 2;
  const left = x * tileSize + padding;
  const top = y * tileSize + padding;
  const size = tileSize - padding * 2;

  ctx.beginPath();
  ctx.roundRect(left, top, size, size, radius);
  ctx.fill();
}

function updateScore() {
  bestScore = Math.max(bestScore, score);
  localStorage.setItem("snakeBestScore", String(bestScore));
  scoreEl.textContent = score;
  bestScoreEl.textContent = bestScore;
}

function endGame() {
  window.clearInterval(gameTimer);
  gameTimer = null;
  isRunning = false;
  isGameOver = true;
  showMessage("Game over", `Final score: ${score}. Press Restart.`);
}

function showMessage(title, text) {
  messageEl.innerHTML = `<strong>${title}</strong><span>${text}</span>`;
  messageEl.classList.remove("hidden");
}

function hideMessage() {
  messageEl.classList.add("hidden");
}

function setDirection(newDirection) {
  const chosen = directions[newDirection];
  const isReverse = chosen.x + direction.x === 0 && chosen.y + direction.y === 0;

  if (isReverse) {
    return;
  }

  nextDirection = chosen;

  if (!isRunning && !isGameOver) {
    startGame();
  }
}

document.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right",
  };

  if (keyMap[event.key]) {
    event.preventDefault();
    setDirection(keyMap[event.key]);
  }

  if (event.key === " ") {
    event.preventDefault();
    isRunning ? pauseGame() : startGame();
  }
});

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => setDirection(button.dataset.direction));
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", restartGame);

bestScoreEl.textContent = bestScore;
resetGame();
