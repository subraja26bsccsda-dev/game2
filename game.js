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
const FORGE_COLLIDER = { x: 527, y: 482, width: 226, height: 168 };
const SOLID_COLLIDERS = [
  ...PLATFORMS.map((platform) => ({ ...platform, height: 33 })),
  { x: 0, y: GROUND_Y, width: GAME_WIDTH, height: GAME_HEIGHT - GROUND_Y },
  FORGE_COLLIDER,
  { x: -PLAYER_WIDTH, y: 0, width: PLAYER_WIDTH, height: GAME_HEIGHT },
  { x: GAME_WIDTH, y: 0, width: PLAYER_WIDTH, height: GAME_HEIGHT },
];
const INTERACTABLES = [
  {
    label: "forge",
    bounds: { x: 475, y: 548, width: 330, height: 102 },
  },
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
let activeInteractable = null;
let interactionMessage = "";
let interactionMessageTimer = 0;
let forgePulse = 0;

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

    if (!event.repeat && event.code === "KeyE" && activeInteractable) {
      interactionMessage = `You tend the ${activeInteractable.label}.`;
      interactionMessageTimer = 2.2;
      forgePulse = 1;
    }
  });

  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", () => keys.clear());
}

function update(deltaTime) {
  animationTime += deltaTime;
  forgePulse = Math.max(0, forgePulse - deltaTime);
  interactionMessageTimer = Math.max(0, interactionMessageTimer - deltaTime);
  if (interactionMessageTimer === 0) interactionMessage = "";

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

  const previousX = player.x;
  player.x += player.velocityX * deltaTime;
  for (const collider of SOLID_COLLIDERS) {
    const overlapsVertically =
      player.y < collider.y + collider.height &&
      player.y + PLAYER_HEIGHT > collider.y;
    if (!overlapsVertically) continue;

    const crossedRightSide =
      player.velocityX > 0 &&
      previousX + PLAYER_WIDTH <= collider.x &&
      player.x + PLAYER_WIDTH >= collider.x;
    const crossedLeftSide =
      player.velocityX < 0 &&
      previousX >= collider.x + collider.width &&
      player.x <= collider.x + collider.width;
    const overlapsNow = intersectsAABB(playerBounds(), collider);

    if (crossedRightSide || (overlapsNow && player.velocityX > 0)) {
      player.x = collider.x - PLAYER_WIDTH;
      player.velocityX = 0;
    } else if (crossedLeftSide || (overlapsNow && player.velocityX < 0)) {
      player.x = collider.x + collider.width;
      player.velocityX = 0;
    }
  }

  const previousBottom = player.y + PLAYER_HEIGHT;
  player.velocityY += GRAVITY * deltaTime;
  const nextY = player.y + player.velocityY * deltaTime;
  const nextBottom = nextY + PLAYER_HEIGHT;
  player.grounded = false;
  let verticalCollision = false;

  if (player.velocityY >= 0) {
    let landingY = Infinity;

    for (const collider of SOLID_COLLIDERS) {
      const overlapsHorizontally = horizontalOverlap(
        playerBounds(player.x, nextY),
        collider,
      );
      if (
        overlapsHorizontally &&
        previousBottom <= collider.y &&
        nextBottom >= collider.y &&
        collider.y < landingY
      ) {
        landingY = collider.y;
      }
    }

    if (landingY !== Infinity) {
      player.y = landingY - PLAYER_HEIGHT;
      player.velocityY = 0;
      player.grounded = true;
      verticalCollision = true;
    } else {
      player.y = nextY;
    }
  } else {
    let ceilingY = -Infinity;
    for (const collider of SOLID_COLLIDERS) {
      const colliderBottom = collider.y + collider.height;
      const overlapsHorizontally = horizontalOverlap(
        playerBounds(player.x, nextY),
        collider,
      );
      if (
        overlapsHorizontally &&
        player.y >= colliderBottom &&
        nextY <= colliderBottom &&
        colliderBottom > ceilingY
      ) {
        ceilingY = colliderBottom;
      }
    }

    if (ceilingY !== -Infinity) {
      player.y = ceilingY;
      player.velocityY = 0;
      verticalCollision = true;
    } else {
      player.y = nextY;
    }
  }

  if (player.y < 0) {
    player.y = 0;
    if (player.velocityY < 0) player.velocityY = 0;
  }

  if (!verticalCollision) {
    resolveOverlappingSolid();
  }

  player.x = Math.max(0, Math.min(GAME_WIDTH - PLAYER_WIDTH, player.x));
  activeInteractable =
    INTERACTABLES.find((item) => intersectsAABB(playerBounds(), item.bounds)) ??
    null;
}

function playerBounds(x = player.x, y = player.y) {
  return { x, y, width: PLAYER_WIDTH, height: PLAYER_HEIGHT };
}

function horizontalOverlap(first, second) {
  return first.x < second.x + second.width && first.x + first.width > second.x;
}

function intersectsAABB(first, second) {
  return (
    horizontalOverlap(first, second) &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function resolveOverlappingSolid() {
  for (const collider of SOLID_COLLIDERS) {
    const bounds = playerBounds();
    if (!intersectsAABB(bounds, collider)) continue;

    const overlapTop = bounds.y + bounds.height - collider.y;
    const overlapBottom = collider.y + collider.height - bounds.y;
    if (overlapTop <= overlapBottom && player.velocityY >= 0) {
      player.y = collider.y - PLAYER_HEIGHT;
      player.velocityY = 0;
      player.grounded = true;
    } else {
      player.y = collider.y + collider.height;
      player.velocityY = 0;
    }
  }
}

function render() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground();
  drawRoseWindow();
  drawSidePatterns();
  drawForge();
  drawBellows(74, 490, 1);
  drawBellows(GAME_WIDTH - 74, 490, -1);

  for (const platform of PLATFORMS) {
    drawPlatform(platform.x, platform.y, platform.width);
  }
  drawPlatform(0, GROUND_Y, GAME_WIDTH);
  drawPlayer();
  drawControls();
}

function drawBackground() {
  const wall = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  wall.addColorStop(0, "#17192c");
  wall.addColorStop(0.65, "#25263a");
  wall.addColorStop(1, "#382d35");
  context.fillStyle = wall;
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  context.fillStyle = "rgba(10, 12, 24, 0.38)";
  context.fillRect(0, 0, 34, GAME_HEIGHT);
  context.fillRect(GAME_WIDTH - 34, 0, 34, GAME_HEIGHT);

  context.strokeStyle = "rgba(238, 184, 111, 0.18)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(40, 0);
  context.lineTo(40, GROUND_Y);
  context.moveTo(GAME_WIDTH - 40, 0);
  context.lineTo(GAME_WIDTH - 40, GROUND_Y);
  context.stroke();

  for (let x = 70; x < GAME_WIDTH; x += 170) {
    context.fillStyle = "#69617a";
    context.beginPath();
    context.arc(x, 100 + ((x * 7) % 150), 2, 0, Math.PI * 2);
    context.fill();
  }
}

function drawRoseWindow() {
  const centerX = GAME_WIDTH / 2;
  const centerY = 250;
  const outerRadius = 218;

  context.fillStyle = "#100f1c";
  context.beginPath();
  context.arc(centerX, centerY, outerRadius + 10, 0, Math.PI * 2);
  context.fill();

  const glassColors = [
    "#a43f53",
    "#c0704d",
    "#bd9a49",
    "#397c78",
    "#41669b",
    "#765391",
  ];
  const segments = 12;
  const startAngle = -Math.PI / 2;
  for (let i = 0; i < segments; i += 1) {
    const angle = startAngle + (i * Math.PI * 2) / segments;
    drawGlassWedge(
      centerX,
      centerY,
      64,
      198,
      angle + 0.018,
      angle + (Math.PI * 2) / segments - 0.018,
      glassColors[i % glassColors.length],
    );
  }

  context.save();
  context.translate(centerX, centerY);
  for (let i = 0; i < 8; i += 1) {
    context.save();
    context.rotate((i * Math.PI) / 4);
    context.fillStyle = i % 2 === 0 ? "#df9a5c" : "#6f9c9b";
    context.strokeStyle = "#211a2d";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(0, -26);
    context.bezierCurveTo(34, -56, 27, -112, 0, -151);
    context.bezierCurveTo(-27, -112, -34, -56, 0, -26);
    context.closePath();
    context.fill();
    context.stroke();
    context.restore();
  }
  context.restore();

  context.strokeStyle = "#201a2a";
  context.lineWidth = 11;
  [64, 148, 198, outerRadius].forEach((radius) => {
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.stroke();
  });
  context.strokeStyle = "#e9b46b";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(centerX, centerY, outerRadius + 5, 0, Math.PI * 2);
  context.stroke();

  for (let i = 0; i < segments; i += 1) {
    const angle = startAngle + (i * Math.PI * 2) / segments;
    context.fillStyle = "#f4ce81";
    context.beginPath();
    context.arc(
      centerX + Math.cos(angle) * 174,
      centerY + Math.sin(angle) * 174,
      4,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  const heart = context.createRadialGradient(centerX, centerY, 3, centerX, centerY, 56);
  heart.addColorStop(0, "#ffe09a");
  heart.addColorStop(0.35, "#cb664e");
  heart.addColorStop(1, "#572b49");
  context.fillStyle = heart;
  context.beginPath();
  context.arc(centerX, centerY, 53, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#f4ce81";
  context.lineWidth = 4;
  context.stroke();

  context.fillStyle = "#fff1bd";
  context.beginPath();
  context.arc(centerX, centerY, 13, 0, Math.PI * 2);
  context.fill();
}

function drawGlassWedge(centerX, centerY, innerRadius, outerRadius, start, end, color) {
  context.fillStyle = color;
  context.strokeStyle = "#211a2d";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(
    centerX + Math.cos(start) * innerRadius,
    centerY + Math.sin(start) * innerRadius,
  );
  context.lineTo(
    centerX + Math.cos(start) * outerRadius,
    centerY + Math.sin(start) * outerRadius,
  );
  context.arc(centerX, centerY, outerRadius, start, end);
  context.lineTo(
    centerX + Math.cos(end) * innerRadius,
    centerY + Math.sin(end) * innerRadius,
  );
  context.arc(centerX, centerY, innerRadius, end, start, true);
  context.closePath();
  context.fill();
  context.stroke();
}

function drawSidePatterns() {
  for (const [x, direction] of [[48, 1], [GAME_WIDTH - 48, -1]]) {
    context.save();
    context.translate(x, 134);
    context.scale(direction, 1);

    context.strokeStyle = "rgba(230, 177, 105, 0.5)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(112, 0);
    context.lineTo(112, 360);
    context.lineTo(0, 360);
    context.stroke();

    for (let i = 0; i < 4; i += 1) {
      const y = 28 + i * 91;
      context.save();
      context.translate(55, y);
      context.rotate(Math.PI / 4);
      context.fillStyle = i % 2 === 0 ? "#745044" : "#3e5b68";
      context.strokeStyle = "#d49a5b";
      context.lineWidth = 2;
      context.fillRect(-18, -18, 36, 36);
      context.strokeRect(-18, -18, 36, 36);
      context.fillStyle = "#e8c27d";
      context.fillRect(-6, -6, 12, 12);
      context.restore();
    }

    context.restore();
  }

  drawGear(168, 412, 34, "#85604b");
  drawGear(GAME_WIDTH - 168, 412, 34, "#85604b");
}

function drawGear(centerX, centerY, radius, color) {
  context.fillStyle = color;
  context.strokeStyle = "#1b1929";
  context.lineWidth = 5;
  context.beginPath();
  for (let i = 0; i < 24; i += 1) {
    const angle = (i * Math.PI * 2) / 24;
    const toothRadius = i % 2 === 0 ? radius : radius * 0.8;
    const x = centerX + Math.cos(angle) * toothRadius;
    const y = centerY + Math.sin(angle) * toothRadius;
    if (i === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "#242236";
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.48, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#e5ad68";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#e5ad68";
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.13, 0, Math.PI * 2);
  context.fill();
}

function drawForge() {
  const chimney = context.createLinearGradient(602, 0, 678, 0);
  chimney.addColorStop(0, "#493746");
  chimney.addColorStop(0.5, "#a45c42");
  chimney.addColorStop(1, "#493746");
  context.fillStyle = chimney;
  context.fillRect(602, 381, 76, 105);
  context.fillStyle = "#d08c53";
  context.fillRect(594, 378, 92, 12);
  context.fillStyle = "#31263a";
  context.fillRect(617, 397, 12, 44);
  context.fillRect(651, 397, 12, 44);

  context.fillStyle = "#5b3b3b";
  context.beginPath();
  context.moveTo(527, 522);
  context.lineTo(555, 482);
  context.lineTo(725, 482);
  context.lineTo(753, 522);
  context.lineTo(753, 650);
  context.lineTo(527, 650);
  context.closePath();
  context.fill();

  const stone = context.createLinearGradient(0, 485, 0, 650);
  stone.addColorStop(0, "#9a6047");
  stone.addColorStop(0.3, "#66424a");
  stone.addColorStop(1, "#352c3c");
  context.fillStyle = stone;
  context.fillRect(550, 493, 180, 157);

  context.strokeStyle = "#e6b16b";
  context.lineWidth = 5;
  context.strokeRect(550, 493, 180, 157);
  context.fillStyle = "#c17a49";
  context.fillRect(541, 482, 198, 16);
  context.fillStyle = "#f4c578";
  context.fillRect(541, 482, 198, 4);

  context.fillStyle = "#271b2b";
  context.beginPath();
  context.roundRect(594, 522, 92, 128, [44, 44, 0, 0]);
  context.fill();
  context.strokeStyle = "#d49356";
  context.lineWidth = 5;
  context.stroke();

  const fireGlow = context.createRadialGradient(640, 608, 4, 640, 608, 52);
  fireGlow.addColorStop(0, "rgba(255, 227, 128, 0.95)");
  fireGlow.addColorStop(0.4, "rgba(255, 119, 53, 0.8)");
  fireGlow.addColorStop(1, "rgba(239, 71, 46, 0)");
  context.fillStyle = fireGlow;
  context.fillRect(585, 550, 110, 100);

  if (forgePulse > 0) {
    context.fillStyle = `rgba(255, 174, 76, ${forgePulse * 0.24})`;
    context.beginPath();
    context.ellipse(640, 608, 72, 56, 0, 0, Math.PI * 2);
    context.fill();
  }

  const flameSway = Math.sin(animationTime * 5) * 5;
  context.fillStyle = "#ffb342";
  context.beginPath();
  context.moveTo(611, 637);
  context.quadraticCurveTo(600 + flameSway, 604, 622, 581);
  context.quadraticCurveTo(620, 608, 640, 570);
  context.quadraticCurveTo(663 - flameSway, 605, 658, 637);
  context.closePath();
  context.fill();
  context.fillStyle = "#fff0a6";
  context.beginPath();
  context.moveTo(629, 637);
  context.quadraticCurveTo(626, 610, 642, 594);
  context.quadraticCurveTo(655, 619, 649, 637);
  context.closePath();
  context.fill();
}

function drawBellows(x, y, direction) {
  context.save();
  context.translate(x, y);
  context.scale(direction, 1);

  context.fillStyle = "#563d39";
  context.fillRect(18, 30, 128, 10);
  context.fillStyle = "#d49a5b";
  context.fillRect(12, 40, 142, 6);
  context.fillStyle = "#75513d";
  context.fillRect(38, 22, 8, 24);
  context.fillRect(124, 22, 8, 24);

  context.fillStyle = "#9c5945";
  context.strokeStyle = "#322638";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(45, -19);
  context.lineTo(101, -32);
  context.lineTo(123, -18);
  context.lineTo(123, 16);
  context.lineTo(101, 30);
  context.lineTo(45, 17);
  context.closePath();
  context.fill();
  context.stroke();

  context.strokeStyle = "#e0a461";
  context.lineWidth = 4;
  for (let rib = 0; rib < 4; rib += 1) {
    const ribX = 57 + rib * 13;
    context.beginPath();
    context.moveTo(ribX, -22 + rib * 2);
    context.lineTo(ribX, 20 - rib * 2);
    context.stroke();
  }

  context.fillStyle = "#47313a";
  context.fillRect(120, -5, 30, 10);
  context.fillStyle = "#f08c50";
  context.beginPath();
  context.moveTo(149, -5);
  context.quadraticCurveTo(168, 0, 149, 5);
  context.fill();
  context.restore();

  drawGear(x + direction * 18, y, 34, "#a06c45");

  context.save();
  context.strokeStyle = "#d9a25e";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x + direction * 18, y);
  context.lineTo(x + direction * 80, y - 2);
  context.stroke();
  context.restore();
}

function drawPlatform(x, y, width) {
  const isFloor = y === GROUND_Y;
  context.fillStyle = isFloor ? "#4b3b43" : "#342c3b";
  context.fillRect(x, y + 5, width, isFloor ? GAME_HEIGHT - y - 5 : 28);
  context.fillStyle = isFloor ? "#80604e" : "#76513e";
  context.fillRect(x, y + 5, width, 8);
  context.fillStyle = "#d7a364";
  context.fillRect(x, y, width, 5);
  context.fillStyle = "#f1ca7e";
  context.fillRect(x, y, width, 2);

  context.strokeStyle = "rgba(25, 22, 34, 0.65)";
  context.lineWidth = 2;
  const tileWidth = isFloor ? 64 : 44;
  for (let tileX = x + tileWidth; tileX < x + width; tileX += tileWidth) {
    context.beginPath();
    context.moveTo(tileX, y + 8);
    context.lineTo(tileX, isFloor ? GAME_HEIGHT : y + 33);
    context.stroke();
  }

  context.fillStyle = "#edc276";
  for (let rivetX = x + 12; rivetX < x + width - 8; rivetX += 44) {
    context.beginPath();
    context.arc(rivetX, y + 18, 2, 0, Math.PI * 2);
    context.fill();
  }

  if (!isFloor) {
    context.fillStyle = "#51404a";
    for (let braceX = x + 22; braceX < x + width; braceX += 88) {
      context.beginPath();
      context.moveTo(braceX, y + 33);
      context.lineTo(braceX + 12, y + 42);
      context.lineTo(braceX + 24, y + 33);
      context.closePath();
      context.fill();
    }
  }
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

  if (activeInteractable) {
    context.fillStyle = "#f4c578";
    context.fillText(`E  TEND THE ${activeInteractable.label.toUpperCase()}`, 28, 86);
  }
  if (interactionMessage) {
    context.fillStyle = "#ffe4bd";
    context.fillText(interactionMessage, 28, activeInteractable ? 110 : 86);
  }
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
