"use strict";

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const MAX_DELTA_TIME = 0.1;

const canvas = document.getElementById("game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Required canvas element "#game-canvas" was not found.');
}

const context = canvas.getContext("2d");
if (!context) {
  throw new Error("Unable to initialize the 2D Canvas rendering context.");
}

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let previousFrameTime = 0;

function initialize() {
  context.imageSmoothingEnabled = true;
}

function update(deltaTime) {
  // Game state updates will be added here.
}

function render() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.fillStyle = "#171a2b";
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

function gameLoop(timestamp) {
  const elapsed = previousFrameTime === 0 ? 0 : (timestamp - previousFrameTime) / 1000;
  const deltaTime = Math.min(elapsed, MAX_DELTA_TIME);
  previousFrameTime = timestamp;

  update(deltaTime);
  render();
  requestAnimationFrame(gameLoop);
}

initialize();
requestAnimationFrame(gameLoop);
