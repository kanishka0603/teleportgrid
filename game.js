// Teleport Grid - Phase 2: Grid data model and tile renderer

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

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

renderGrid(sampleGrid);
