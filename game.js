"use strict";

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const MAX_DELTA_TIME = 0.1;
const GRAVITY = 1700;
const JUMP_VELOCITY = -730;
const MOVE_ACCELERATION = 2200;
const MOVE_FRICTION = 2600;
const MAX_MOVE_SPEED = 340;
const GROUND_Y = 650;
const PLAYER_WIDTH = 42;
const PLAYER_HEIGHT = 58;
const PLATFORMS = [
  { x: 185, y: 530, width: 220 },
  { x: 495, y: 440, width: 220 },
  { x: 815, y: 520, width: 250 },
];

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

const keys = new Set();
const player = {
  x: 72,
  y: GROUND_Y - PLAYER_HEIGHT,
  velocityX: 0,
  velocityY: 0,
  facing: 1,
  grounded: true,
};

let previousFrameTime = 0;
let animationTime = 0;

function initialize() {
  context.imageSmoothingEnabled = true;

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) {
      event.preventDefault();
    }

    keys.add(event.code);
    if (
      !event.repeat &&
      ["KeyW", "ArrowUp", "Space"].includes(event.code) &&
      player.grounded
    ) {
      player.velocityY = JUMP_VELOCITY;
      player.grounded = false;
    }
  });

  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", () => keys.clear());
}

function update(deltaTime) {
  animationTime += deltaTime;

  const moveLeft = keys.has("KeyA") || keys.has("ArrowLeft");
  const moveRight = keys.has("KeyD") || keys.has("ArrowRight");
  const direction = Number(moveRight) - Number(moveLeft);

  if (direction !== 0) {
    player.velocityX += direction * MOVE_ACCELERATION * deltaTime;
    player.velocityX = Math.max(
      -MAX_MOVE_SPEED,
      Math.min(MAX_MOVE_SPEED, player.velocityX),
    );
    player.facing = direction;
  } else {
    const friction = MOVE_FRICTION * deltaTime;
    if (Math.abs(player.velocityX) <= friction) {
      player.velocityX = 0;
    } else {
      player.velocityX -= Math.sign(player.velocityX) * friction;
    }
  }

  player.x += player.velocityX * deltaTime;
  player.x = Math.max(0, Math.min(GAME_WIDTH - PLAYER_WIDTH, player.x));
  if (
    (player.x === 0 && player.velocityX < 0) ||
    (player.x === GAME_WIDTH - PLAYER_WIDTH && player.velocityX > 0)
  ) {
    player.velocityX = 0;
  }

  const previousBottom = player.y + PLAYER_HEIGHT;
  player.velocityY += GRAVITY * deltaTime;
  const nextY = player.y + player.velocityY * deltaTime;
  const nextBottom = nextY + PLAYER_HEIGHT;
  player.grounded = false;

  if (player.velocityY >= 0) {
    const surfaces = [...PLATFORMS, { x: 0, y: GROUND_Y, width: GAME_WIDTH }];
    let landingY = Infinity;

    for (const surface of surfaces) {
      const overlapsHorizontally =
        player.x + PLAYER_WIDTH > surface.x &&
        player.x < surface.x + surface.width;
      if (
        overlapsHorizontally &&
        previousBottom <= surface.y &&
        nextBottom >= surface.y &&
        surface.y < landingY
      ) {
        landingY = surface.y;
      }
    }

    if (landingY !== Infinity) {
      player.y = landingY - PLAYER_HEIGHT;
      player.velocityY = 0;
      player.grounded = true;
    } else {
      player.y = nextY;
    }
  } else {
    player.y = nextY;
  }

  if (player.y < 0) {
    player.y = 0;
    if (player.velocityY < 0) player.velocityY = 0;
  }
}

function render() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.fillStyle = "#171a2b";
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  context.fillStyle = "#292d48";
  for (let x = 70; x < GAME_WIDTH; x += 170) {
    context.beginPath();
    context.arc(x, 100 + ((x * 7) % 150), 2, 0, Math.PI * 2);
    context.fill();
  }

  for (const platform of PLATFORMS) {
    drawPlatform(platform.x, platform.y, platform.width);
  }
  drawPlatform(0, GROUND_Y, GAME_WIDTH);
  drawPlayer();
  drawControls();
}

function drawPlatform(x, y, width) {
  context.fillStyle = "#303652";
  context.fillRect(x, y, width, GAME_HEIGHT - y);
  context.fillStyle = "#76f2d3";
  context.fillRect(x, y, width, 5);
  context.fillStyle = "rgba(118, 242, 211, 0.12)";
  context.fillRect(x, y + 5, width, 8);
}

function drawPlayer() {
  const running = player.grounded && Math.abs(player.velocityX) > 25;
  const swing = running ? Math.sin(animationTime * 14) * 0.55 : 0;
  const bob = player.grounded && !running ? Math.sin(animationTime * 3) * 1.2 : 0;

  context.save();
  context.translate(
    player.x + PLAYER_WIDTH / 2,
    player.y + PLAYER_HEIGHT + bob,
  );
  context.scale(player.facing, 1);
  context.lineCap = "round";

  context.strokeStyle = "#ffca86";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-8, -20);
  context.lineTo(-10 + swing * 9, -8);
  context.moveTo(8, -20);
  context.lineTo(10 - swing * 9, -8);
  context.stroke();

  context.fillStyle = "#ffca86";
  context.beginPath();
  context.ellipse(-10 + swing * 9, -7, 5, 3, 0, 0, Math.PI * 2);
  context.ellipse(10 - swing * 9, -7, 5, 3, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#a58bff";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(-7, -18);
  context.lineTo(-8 - swing * 12, -3);
  context.moveTo(7, -18);
  context.lineTo(8 + swing * 12, -3);
  context.stroke();

  context.fillStyle = "#7de8d0";
  context.beginPath();
  context.roundRect(-14, -43, 28, 27, 8);
  context.fill();

  context.fillStyle = "#ffe4bd";
  context.beginPath();
  context.roundRect(-13, -60, 26, 23, 9);
  context.fill();

  context.fillStyle = "#292742";
  context.beginPath();
  context.arc(5, -49, 2, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#292742";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(6, -43, 4, 0.2, 1.5);
  context.stroke();

  context.fillStyle = "#ff9d87";
  context.beginPath();
  context.arc(10, -44, 2.5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawControls() {
  context.fillStyle = "#c5c8dd";
  context.font = "600 16px system-ui, sans-serif";
  context.fillText("MOVE  A / D  or  \u2190 / \u2192", 28, 38);
  context.fillText("JUMP  W / \u2191 / SPACE", 28, 62);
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
