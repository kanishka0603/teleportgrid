// Teleport Grid - Phase 22: Win modal with Next Level & final polish

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const levelLabelEl = document.getElementById("level-label");
const keysLabelEl = document.getElementById("keys-label");
const movesLabelEl = document.getElementById("moves-label");
const timeLabelEl = document.getElementById("time-label");
const bestLabelEl = document.getElementById("best-label");
const levelButtons = document.querySelectorAll(".level-btn");
const muteBtn = document.getElementById("mute-btn");
const undoBtn = document.getElementById("undo-btn");
const restartBtn = document.getElementById("restart-btn");
const dpadButtons = document.querySelectorAll(".dpad-btn");
const winModal = document.getElementById("win-modal");
const modalTitleEl = document.getElementById("modal-title");
const modalStarsEl = document.getElementById("modal-stars");
const modalStatsEl = document.getElementById("modal-stats");
const modalReplayBtn = document.getElementById("modal-replay-btn");
const modalNextBtn = document.getElementById("modal-next-btn");

const TILE = {
  FLOOR: 0,
  WALL: 1,
  START: 2,
  EXIT: 3,
  PORTAL_A: 4,
  PORTAL_B: 5,
  PORTAL_C: 6,
  KEY: 7,
  BOOST_UP: 8,
  BOOST_RIGHT: 9,
  BOOST_DOWN: 10,
  BOOST_LEFT: 11,
  HAZARD: 12,
  LASER_GATE: 13,
};

const BOOST_DIRS = {
  [TILE.BOOST_UP]: { dr: -1, dc: 0, symbol: "▲" },
  [TILE.BOOST_RIGHT]: { dr: 0, dc: 1, symbol: "▶" },
  [TILE.BOOST_DOWN]: { dr: 1, dc: 0, symbol: "▼" },
  [TILE.BOOST_LEFT]: { dr: 0, dc: -1, symbol: "◀" },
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
      [0, 1, 4, 0, 12, 0, 1, 0],
      [0, 0, 0, 1, 1, 0, 1, 0],
      [1, 1, 0, 0, 1, 1, 4, 10],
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
      [0, 1, 0, 1, 0, 0, 1, 4, 10, 0],
      [0, 1, 0, 4, 1, 0, 1, 1, 0, 1],
      [0, 0, 0, 1, 1, 12, 0, 1, 0, 0],
      [1, 1, 1, 1, 1, 1, 0, 5, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 1, 1, 1],
      [0, 1, 1, 0, 1, 1, 1, 1, 7, 0],
      [0, 5, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 13, 0, 0, 0, 1],
      [0, 0, 0, 1, 1, 1, 1, 1, 0, 3],
    ],
  },
  {
    id: "hard",
    name: "Hard",
    parMoves: 25,
    grid: [
      [2, 0, 0, 1, 0, 0, 1, 0, 0, 7, 1, 0],
      [0, 1, 0, 1, 0, 0, 1, 0, 1, 4, 10, 0],
      [0, 1, 0, 0, 4, 1, 1, 0, 1, 1, 0, 1],
      [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0],
      [1, 1, 1, 1, 1, 1, 0, 1, 5, 0, 0, 1],
      [0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1],
      [0, 1, 5, 0, 1, 0, 1, 1, 0, 12, 0, 0],
      [0, 1, 1, 0, 1, 0, 1, 0, 6, 0, 1, 0],
      [0, 7, 0, 0, 1, 1, 1, 0, 1, 0, 1, 0],
      [0, 6, 0, 1, 1, 0, 0, 0, 1, 0, 13, 0],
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
let moveHistory = [];
let particles = [];
let animFrameId = null;
let elapsedSeconds = 0;
let timerInterval = null;

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, "0")}s` : `${secs}s`;
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    elapsedSeconds += 1;
    timeLabelEl.textContent = formatTime(elapsedSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

const STORAGE_KEY = "teleport-grid-records-v1";
let records = loadRecords();
let audioCtx = null;
let isMuted = false;

function getAudioContext() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", volume = 0.08) {
  if (isMuted) return;
  const ac = getAudioContext();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);

  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
}

const SOUND_EFFECTS = {
  step: () => playTone(260, 0.06, "sine", 0.05),
  teleport: () => {
    playTone(520, 0.12, "triangle", 0.09);
    setTimeout(() => playTone(780, 0.14, "sine", 0.08), 55);
  },
  key: () => {
    playTone(660, 0.09, "triangle", 0.08);
    setTimeout(() => playTone(880, 0.12, "triangle", 0.08), 60);
  },
  hazard: () => playTone(140, 0.22, "sawtooth", 0.09),
  win: () => {
    playTone(523, 0.12, "triangle", 0.09);
    setTimeout(() => playTone(659, 0.12, "triangle", 0.09), 90);
    setTimeout(() => playTone(784, 0.22, "triangle", 0.1), 180);
  },
};

function playSound(name) {
  if (SOUND_EFFECTS[name]) SOUND_EFFECTS[name]();
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function updateBestRecord(levelId, moveCount, seconds, stars) {
  const prev = records[levelId];
  const next = {
    stars: prev ? Math.max(prev.stars, stars) : stars,
    bestMoves: prev ? Math.min(prev.bestMoves, moveCount) : moveCount,
    bestTime: prev ? Math.min(prev.bestTime, seconds) : seconds,
  };
  records[levelId] = next;
  saveRecords();
}

function calculateStars(moveCount, parMoves) {
  if (moveCount <= parMoves) return 3;
  if (moveCount <= parMoves + 5) return 2;
  return 1;
}

function spawnParticles(row, col, color, count = 14) {
  const cx = col * tileSize + tileSize / 2;
  const cy = row * tileSize + tileSize / 2;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
    const speed = 1.2 + Math.random() * 2.4;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 2 + Math.random() * 2.5,
      color,
      alpha: 1,
    });
  }

  if (!animFrameId) {
    animFrameId = requestAnimationFrame(animateParticles);
  }
}

function animateParticles() {
  particles = particles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= 0.045;
    return p.alpha > 0.02;
  });

  render();

  if (particles.length > 0) {
    animFrameId = requestAnimationFrame(animateParticles);
  } else {
    animFrameId = null;
  }
}

function drawParticles() {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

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

function isLaserActive() {
  return moves % 2 === 1;
}

function updateHud() {
  levelLabelEl.textContent = getCurrentLevel().name;
  keysLabelEl.textContent = `${collectedKeys.size}/${totalKeys}`;
  movesLabelEl.textContent = String(moves);
  timeLabelEl.textContent = formatTime(elapsedSeconds);
  const best = records[getCurrentLevel().id];
  bestLabelEl.textContent = best
    ? `${"★".repeat(best.stars)} • ${best.bestMoves} moves • ${formatTime(best.bestTime)}`
    : "—";
  undoBtn.disabled = moveHistory.length === 0;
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
  } else if (BOOST_DIRS[type]) {
    const cx = x + tileSize / 2;
    const cy = y + tileSize / 2;

    ctx.save();
    ctx.fillStyle = "rgba(20, 184, 166, 0.18)";
    ctx.fillRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);
    ctx.strokeStyle = "#14b8a6";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);

    ctx.fillStyle = "#2dd4bf";
    ctx.font = `bold ${Math.round(tileSize * 0.4)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(BOOST_DIRS[type].symbol, cx, cy + 1);
    ctx.restore();
  } else if (type === TILE.HAZARD) {
    const cx = x + tileSize / 2;
    const cy = y + tileSize / 2;
    const r = tileSize * 0.24;

    ctx.save();
    ctx.fillStyle = "rgba(239, 68, 68, 0.2)";
    ctx.fillRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r);
    ctx.lineTo(cx + r, cy + r);
    ctx.moveTo(cx + r, cy - r);
    ctx.lineTo(cx - r, cy + r);
    ctx.stroke();
    ctx.restore();
  } else if (type === TILE.LASER_GATE) {
    const active = isLaserActive();
    const cy = y + tileSize / 2;

    ctx.save();
    ctx.fillStyle = active ? "rgba(249, 115, 22, 0.2)" : "rgba(100, 116, 139, 0.1)";
    ctx.fillRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);

    ctx.strokeStyle = active ? "#f97316" : "#475569";
    ctx.lineWidth = active ? 4 : 2;
    if (!active) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x + pad, cy);
    ctx.lineTo(x + tileSize - pad, cy);
    ctx.stroke();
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

function applyTileEffects(grid) {
  let steps = 0;
  while (steps < 16) {
    steps += 1;
    const tile = grid[player.row][player.col];

    if (tile === TILE.HAZARD || (tile === TILE.LASER_GATE && isLaserActive())) {
      spawnParticles(player.row, player.col, "#ef4444", 16);
      playSound("hazard");
      return "hazard";
    }

    if (tile === TILE.KEY && !collectedKeys.has(`${player.row},${player.col}`)) {
      collectedKeys.add(`${player.row},${player.col}`);
      spawnParticles(player.row, player.col, "#facc15", 12);
      playSound("key");
    }

    if (PORTAL_STYLES[tile]) {
      const linked = findLinkedPortal(grid, player.row, player.col);
      if (linked) {
        const color = PORTAL_STYLES[tile].stroke;
        spawnParticles(player.row, player.col, color, 14);
        player.row = linked.row;
        player.col = linked.col;
        spawnParticles(player.row, player.col, color, 14);
        playSound("teleport");
        break;
      }
    }

    if (BOOST_DIRS[tile]) {
      const { dr, dc } = BOOST_DIRS[tile];
      const slideRow = player.row + dr;
      const slideCol = player.col + dc;
      if (isWalkable(grid, slideRow, slideCol)) {
        player.row = slideRow;
        player.col = slideCol;
        continue;
      }
    }
    break;
  }
  return "ok";
}

function movePlayer(dRow, dCol) {
  if (levelComplete) return false;

  const grid = getCurrentLevel().grid;
  const nextRow = player.row + dRow;
  const nextCol = player.col + dCol;

  if (!isWalkable(grid, nextRow, nextCol)) {
    return false;
  }

  moveHistory.push({
    row: player.row,
    col: player.col,
    moves,
    collectedKeys: new Set(collectedKeys),
  });

  player.row = nextRow;
  player.col = nextCol;
  moves += 1;
  startTimer();

  const outcome = applyTileEffects(grid);
  if (outcome === "hazard") {
    spawnPlayer(grid);
  } else if (grid[player.row][player.col] === TILE.EXIT && isExitUnlocked()) {
    levelComplete = true;
    stopTimer();
    const stars = calculateStars(moves, getCurrentLevel().parMoves);
    updateBestRecord(getCurrentLevel().id, moves, elapsedSeconds, stars);
    spawnParticles(player.row, player.col, "#22c55e", 22);
    playSound("win");
    showWinModal(stars);
  } else {
    playSound("step");
  }

  updateHud();
  render();
  return true;
}

function undoMove() {
  if (moveHistory.length === 0) return;

  const prev = moveHistory.pop();
  player.row = prev.row;
  player.col = prev.col;
  moves = prev.moves;
  collectedKeys = prev.collectedKeys;
  levelComplete = false;
  updateHud();
  render();
}

function loadLevel(index) {
  currentLevelIndex = index;
  const grid = getCurrentLevel().grid;
  tileSize = canvas.width / grid.length;
  stopTimer();
  elapsedSeconds = 0;
  moves = 0;
  levelComplete = false;
  collectedKeys = new Set();
  moveHistory = [];
  totalKeys = countKeys(grid);
  hideWinModal();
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

  if (key === "z") {
    event.preventDefault();
    undoMove();
    return;
  }

  const dir = KEY_DIRECTIONS[key];
  if (!dir) return;

  event.preventDefault();
  movePlayer(dir[0], dir[1]);
}

function showWinModal(stars) {
  const isLastLevel = currentLevelIndex >= LEVELS.length - 1;
  modalTitleEl.textContent = isLastLevel ? "ALL LEVELS CLEARED!" : "LEVEL COMPLETE!";
  modalStarsEl.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  modalStatsEl.textContent = `${moves} moves • ${formatTime(elapsedSeconds)}`;
  modalNextBtn.textContent = isLastLevel ? "Play Again (Easy)" : "Next Level";
  winModal.hidden = false;
}

function hideWinModal() {
  winModal.hidden = true;
}

function render() {
  renderGrid(getCurrentLevel().grid);
  drawPlayer();
  drawParticles();
}

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    loadLevel(Number(btn.dataset.level));
    btn.blur();
  });
});

muteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  muteBtn.textContent = isMuted ? "Sound: Off" : "Sound: On";
  muteBtn.setAttribute("aria-pressed", String(isMuted));
  muteBtn.blur();
});

undoBtn.addEventListener("click", () => {
  undoMove();
  undoBtn.blur();
});

restartBtn.addEventListener("click", () => {
  restartLevel();
  restartBtn.blur();
});

dpadButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    movePlayer(Number(btn.dataset.dr), Number(btn.dataset.dc));
  });
});

modalReplayBtn.addEventListener("click", () => {
  restartLevel();
  modalReplayBtn.blur();
});

modalNextBtn.addEventListener("click", () => {
  const nextIndex = (currentLevelIndex + 1) % LEVELS.length;
  loadLevel(nextIndex);
  modalNextBtn.blur();
});

window.addEventListener("keydown", handleKeyDown);
loadLevel(0);
