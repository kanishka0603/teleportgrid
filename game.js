// Teleport Grid - Phase 12: Collectible Energy Keys to unlock the exit portal

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const levelLabelEl = document.getElementById("level-label");
const keysLabelEl = document.getElementById("keys-label");
const movesLabelEl = document.getElementById("moves-label");
const levelButtons = document.querySelectorAll(".level-btn");
const restartBtn = document.getElementById("restart-btn");

const TILE = {
  FLOOR: 0,
  WALL: 1,
  START: 2,
  EXIT: 3,
  PORTAL_A: 4,
  PORTAL_B: 5,
  PORTAL_C: 6,
  KEY: 7,
};

const PORTAL_STYLES = {
  [TILE.PORTAL_A]: { stroke: "#a855f7", fill: "rgba(168, 85, 247, 0.25)", label: "A" },
  [TILE.PORTAL_B]: { stroke: "#f59e0b", fill: "rgba(245, 158, 11, 0.25)", label: "B" },
  [TILE.PORTAL_C]: { stroke: "#ec4899", fill: "rgba(236, 72, 153, 0.25)", label: "C" },
};

const LEVELS = [
  {
    id: "easy",
    name: "Easy",
    parMoves: 9,
    grid: [
      [2, 0, 0, 1, 0, 0, 0, 0],
      [0, 1, 0, 1, 0, 1, 1, 0],
      [0, 1, 4, 0, 0, 0, 1, 0],
      [0, 0, 0, 1, 1, 0, 1, 0],
      [1, 1, 0, 0, 1, 1, 4, 0],
      [0, 0, 0, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 1, 7, 0],
      [0, 1, 1, 1, 0, 1, 0, 3],
    ],
  },
  {
    id: "medium",
    name: "Medium",
    parMoves: 20,
    grid: [
      [2, 0, 0, 1, 0, 0, 1, 7, 0, 0],
      [0, 1, 0, 1, 0, 0, 1, 4, 0, 0],
      [0, 1, 0, 4, 1, 0, 1, 1, 0, 1],
      [0, 0, 0, 1, 1, 0, 0, 1, 0, 0],
      [1, 1, 1, 1, 1, 1, 0, 5, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 1, 1, 1],
      [0, 1, 1, 0, 1, 1, 1, 1, 7, 0],
      [0, 5, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 0, 0, 0, 0, 1],
      [0, 0, 0, 1, 1, 1, 1, 1, 0, 3],
    ],
  },
  {
    id: "hard",
    name: "Hard",
    parMoves: 25,
    grid: [
      [2, 0, 0, 1, 0, 0, 1, 0, 0, 7, 1, 0],
      [0, 1, 0, 1, 0, 0, 1, 0, 1, 4, 0, 0],
      [0, 1, 0, 0, 4, 1, 1, 0, 1, 1, 0, 1],
      [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0],
      [1, 1, 1, 1, 1, 1, 0, 1, 5, 0, 0, 1],
      [0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1],
      [0, 1, 5, 0, 1, 0, 1, 1, 0, 0, 0, 0],
      [0, 1, 1, 0, 1, 0, 1, 0, 6, 0, 1, 0],
      [0, 7, 0, 0, 1, 1, 1, 0, 1, 0, 1, 0],
      [0, 6, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1],
      [0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 3],
    ],
  },
];

let currentLevelIndex = 0;
let tileSize = canvas.width / LEVELS[0].grid.length;

const player = {
  row: 0,
  col: 0,
};

let moves = 0;
let levelComplete = false;
let collectedKeys = new Set();
let totalKeys = 0;

function getCurrentLevel() {
  return LEVELS[currentLevelIndex];
}

function countKeys(grid) {
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === TILE.KEY) count += 1;
    }
  }
  return count;
}

function isExitUnlocked() {
  return collectedKeys.size >= totalKeys;
}

function updateHud() {
  levelLabelEl.textContent = getCurrentLevel().name;
  keysLabelEl.textContent = `${collectedKeys.size}/${totalKeys}`;
  movesLabelEl.textContent = String(moves);
  levelButtons.forEach((btn) => {
    const idx = Number(btn.dataset.level);
    btn.classList.toggle("active", idx === currentLevelIndex);
  });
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
  const cx = player.col * tileSize + tileSize / 2;
  const cy = player.row * tileSize + tileSize / 2;
  const radius = tileSize * 0.28;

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
  const x = col * tileSize;
  const y = row * tileSize;
  const pad = 4;

  // Base floor
  ctx.fillStyle = "#0e1526";
  ctx.fillRect(x, y, tileSize, tileSize);
  ctx.strokeStyle = "#1a2540";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, tileSize, tileSize);

  if (type === TILE.WALL) {
    ctx.fillStyle = "#263554";
    ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
    ctx.strokeStyle = "#3a4f7a";
    ctx.strokeRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
  } else if (type === TILE.START) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
    ctx.fillRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);
  } else if (type === TILE.EXIT) {
    const cx = x + tileSize / 2;
    const cy = y + tileSize / 2;
    const r = tileSize * 0.3;
    const unlocked = isExitUnlocked();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = unlocked ? "rgba(34, 197, 94, 0.25)" : "rgba(148, 163, 184, 0.14)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = unlocked ? "#22c55e" : "#64748b";
    ctx.stroke();
  } else if (type === TILE.KEY && !collectedKeys.has(`${row},${col}`)) {
    const cx = x + tileSize / 2;
    const cy = y + tileSize / 2;
    const r = tileSize * 0.22;

    ctx.save();
    ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fef08a";
    ctx.stroke();
    ctx.restore();
  } else if (PORTAL_STYLES[type]) {
    const style = PORTAL_STYLES[type];
    const cx = x + tileSize / 2;
    const cy = y + tileSize / 2;
    const r = tileSize * 0.32;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fillStyle = style.fill;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = style.stroke;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${Math.round(tileSize * 0.28)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(style.label, cx, cy + 1);
    ctx.restore();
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

function findLinkedPortal(grid, row, col) {
  const portalType = grid[row][col];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if ((r !== row || c !== col) && grid[r][c] === portalType) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

function movePlayer(dRow, dCol) {
  if (levelComplete) return false;

  const grid = getCurrentLevel().grid;
  const nextRow = player.row + dRow;
  const nextCol = player.col + dCol;

  if (!isWalkable(grid, nextRow, nextCol)) {
    return false;
  }

  player.row = nextRow;
  player.col = nextCol;

  if (PORTAL_STYLES[grid[nextRow][nextCol]]) {
    const linked = findLinkedPortal(grid, nextRow, nextCol);
    if (linked) {
      player.row = linked.row;
      player.col = linked.col;
    }
  }

  moves += 1;

  if (grid[player.row][player.col] === TILE.KEY) {
    collectedKeys.add(`${player.row},${player.col}`);
  }

  if (grid[player.row][player.col] === TILE.EXIT && isExitUnlocked()) {
    levelComplete = true;
  }

  updateHud();
  render();
  return true;
}

function loadLevel(index) {
  currentLevelIndex = index;
  const grid = getCurrentLevel().grid;
  tileSize = canvas.width / grid.length;
  moves = 0;
  levelComplete = false;
  collectedKeys = new Set();
  totalKeys = countKeys(grid);
  spawnPlayer(grid);
  updateHud();
  render();
}

function restartLevel() {
  loadLevel(currentLevelIndex);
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

function drawWinBanner() {
  ctx.save();
  ctx.fillStyle = "rgba(9, 13, 22, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.fillStyle = "#22c55e";
  ctx.font = "bold 32px system-ui, sans-serif";
  ctx.fillText("LEVEL COMPLETE!", canvas.width / 2, canvas.height / 2 - 16);

  ctx.fillStyle = "#e6eefc";
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText(`Cleared in ${moves} moves`, canvas.width / 2, canvas.height / 2 + 18);

  ctx.fillStyle = "#8fa3c7";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText("Press R to restart", canvas.width / 2, canvas.height / 2 + 48);
  ctx.restore();
}

function render() {
  renderGrid(getCurrentLevel().grid);
  drawPlayer();
  if (levelComplete) {
    drawWinBanner();
  }
}

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    loadLevel(Number(btn.dataset.level));
    btn.blur();
  });
});

restartBtn.addEventListener("click", () => {
  restartLevel();
  restartBtn.blur();
});

window.addEventListener("keydown", handleKeyDown);
loadLevel(0);
