// Teleport Grid - Phase 1: Initial game shell and canvas setup

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const GRID_SIZE = 8;
const TILE_SIZE = canvas.width / GRID_SIZE;

function drawPlaceholderGrid() {
  ctx.fillStyle = "#090d16";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#1d2942";
  ctx.lineWidth = 1;

  for (let i = 0; i <= GRID_SIZE; i++) {
    const pos = i * TILE_SIZE;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }
}

drawPlaceholderGrid();
