// Teleport Grid - Phase 5: Move counter, level label updates, and restart (R)

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const levelLabelEl = document.getElementById("level-label");
const movesLabelEl = document.getElementById("moves-label");

const TILE = {
  FLOOR: 0,
  WALL: 1,
  START: 2,
  EXIT: 3,
};

const sampleGrid = [
  [2, 0, 0, 1, 0, 0, 0, 0],
  [0, 1, 0, 1, 0, 1, 1, 0],
  [0, 1, 0, 0, 0, 0, 1, 0],
  [0, 0, 0, 1, 1, 0, 1, 0],
  [1, 1, 0, 0, 1, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 1, 0],
  [0, 1, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0, 1, 0, 3],
];

const GRID_SIZE = sampleGrid.length;
const TILE_SIZE = canvas.width / GRID_SIZE;

const player = {
  row: 0,
  col: 0,
};

let moves = 0;
let currentLevelName = "Easy";

function updateHud() {
  levelLabelEl.textContent = currentLevelName;
  movesLabelEl.textContent = String(moves);
}

function findStartPosition(grid) {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === TILE.START) {
        return { row, col };
      }
    }
  }
  return { row: 0, col: 0 };
}

function spawnPlayer(grid) {
  const start = findStartPosition(grid);
  player.row = start.row;
  player.col = start.col;
}

function drawPlayer() {
  const cx = player.col * TILE_SIZE + TILE_SIZE / 2;
  const cy = player.row * TILE_SIZE + TILE_SIZE / 2;
  const radius = TILE_SIZE * 0.28;

  ctx.save();

  // Outer radial glow
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.8);
  glow.addColorStop(0, "rgba(56, 189, 248, 0.75)");
  glow.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Glowing core
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#7dd3fc";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.restore();
}

function drawTile(row, col, type) {
  const x = col * TILE_SIZE;
  const y = row * TILE_SIZE;
  const pad = 4;

  // Base floor
  ctx.fillStyle = "#0e1526";
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.strokeStyle = "#1a2540";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

  if (type === TILE.WALL) {
    ctx.fillStyle = "#263554";
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.strokeStyle = "#3a4f7a";
    ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  } else if (type === TILE.START) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
    ctx.fillRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2);
  } else if (type === TILE.EXIT) {
    const cx = x + TILE_SIZE / 2;
    const cy = y + TILE_SIZE / 2;
    const r = TILE_SIZE * 0.3;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(34, 197, 94, 0.25)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#22c55e";
    ctx.stroke();
  }
}

function renderGrid(grid) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      drawTile(row, col, grid[row][col]);
    }
  }
}

function isWalkable(grid, row, col) {
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) {
    return false;
  }
  return grid[row][col] !== TILE.WALL;
}

function movePlayer(dRow, dCol) {
  const nextRow = player.row + dRow;
  const nextCol = player.col + dCol;

  if (!isWalkable(sampleGrid, nextRow, nextCol)) {
    return false;
  }

  player.row = nextRow;
  player.col = nextCol;
  moves += 1;
  updateHud();
  render();
  return true;
}

function restartLevel() {
  moves = 0;
  spawnPlayer(sampleGrid);
  updateHud();
  render();
}

const KEY_DIRECTIONS = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  w: [-1, 0],
  s: [1, 0],
  a: [0, -1],
  d: [0, 1],
};

function handleKeyDown(event) {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === "r") {
    event.preventDefault();
    restartLevel();
    return;
  }

  const dir = KEY_DIRECTIONS[key];
  if (!dir) return;

  event.preventDefault();
  movePlayer(dir[0], dir[1]);
}

function render() {
  renderGrid(sampleGrid);
  drawPlayer();
}

window.addEventListener("keydown", handleKeyDown);
restartLevel();
