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
const FLOOR_TILE_SIZE = 64;
const FLOOR_TILE_COLLAPSE_DELAY = 2;
const FLOOR_TILE_COLLAPSE_DURATION = 0.32;
const LEVEL_DURATION_SECONDS = 180;
const ADVANCED_LEVEL_DURATION_SECONDS = 150;
const EXPERT_LEVEL_DURATION_SECONDS = 100;
const AWAKENING_LEVEL = 1;
const AWAKENING_LEVEL_DURATION_SECONDS = 300;
const LEVEL_PLATFORM_ADDITIONS = {
  2: [
    { x: 330, y: 380, width: 192 },
    { x: 870, y: 380, width: 192 },
  ],
  3: [
    { x: 55, y: 420, width: 180 },
    { x: 370, y: 330, width: 180 },
    { x: 705, y: 325, width: 190 },
  ],
  4: [
    { x: 200, y: 285, width: 180 },
    { x: 920, y: 280, width: 180 },
  ],
  5: [
    { x: 40, y: 320, width: 170 },
    { x: 555, y: 250, width: 180 },
    { x: 1070, y: 330, width: 170 },
  ],
};
const LEVEL_UNSTABLE_TILE_ADDITIONS = {
  2: ["platform-4-tile-2", "platform-5-tile-1"],
  3: ["platform-6-tile-2", "platform-7-tile-1", "floor-11", "floor-15"],
  4: [
    "platform-8-tile-1",
    "platform-9-tile-2",
    "platform-10-tile-1",
    "floor-5",
    "floor-17",
    "floor-19",
  ],
  5: [
    "platform-11-tile-2",
    "platform-12-tile-2",
    "platform-13-tile-1",
    "floor-2",
    "floor-10",
    "floor-16",
  ],
};
const LEVEL_RULES = {
  1: {
    duration: AWAKENING_LEVEL_DURATION_SECONDS,
    overheatMargin: 180,
    highFailureGraceSeconds: 40,
    forges: {
      "hearth-west": {
        temperature: 620,
        target: 740,
        coolingRate: 2,
        criticalLow: 250,
        criticalHigh: 1400,
        failureGraceSeconds: 40,
      },
      "hearth-east": {
        temperature: 280,
        target: 400,
        coolingRate: 3,
        criticalLow: 150,
        criticalHigh: 1200,
        failureGraceSeconds: 40,
      },
    },
  },
  2: {
    duration: LEVEL_DURATION_SECONDS,
    overheatMargin: 180,
    highFailureGraceSeconds: 30,
    forges: {
      "hearth-west": {
        temperature: 620,
        target: 1020,
        coolingRate: 6,
        criticalLow: 400,
        criticalHigh: 1450,
        failureGraceSeconds: 30,
      },
      "hearth-east": {
        temperature: 280,
        target: 600,
        coolingRate: 9,
        criticalLow: 250,
        criticalHigh: 1350,
        failureGraceSeconds: 30,
      },
    },
  },
  3: {
    duration: ADVANCED_LEVEL_DURATION_SECONDS,
    overheatMargin: 170,
    highFailureGraceSeconds: 25,
    forges: {
      "hearth-west": {
        temperature: 620,
        target: 1060,
        coolingRate: 7,
        criticalLow: 420,
        criticalHigh: 1460,
        failureGraceSeconds: 25,
      },
      "hearth-east": {
        temperature: 280,
        target: 720,
        coolingRate: 10,
        criticalLow: 250,
        criticalHigh: 1400,
        failureGraceSeconds: 25,
      },
      "hearth-glass": {
        temperature: 360,
        target: 620,
        coolingRate: 8,
        criticalLow: 240,
        criticalHigh: 1350,
        failureGraceSeconds: 25,
      },
    },
  },
  4: {
    duration: EXPERT_LEVEL_DURATION_SECONDS,
    overheatMargin: 130,
    highFailureGraceSeconds: 5,
    forges: {
      "hearth-west": {
        temperature: 620,
        target: 1260,
        coolingRate: 9,
        criticalLow: 500,
        criticalHigh: 1460,
        failureGraceSeconds: 18,
      },
      "hearth-east": {
        temperature: 280,
        target: 690,
        coolingRate: 13,
        criticalLow: 250,
        criticalHigh: 1400,
        failureGraceSeconds: 18,
      },
      "hearth-glass": {
        temperature: 360,
        target: 980,
        coolingRate: 11,
        criticalLow: 320,
        criticalHigh: 1450,
        failureGraceSeconds: 18,
      },
    },
  },
  5: {
    duration: 75,
    overheatMargin: 150,
    highFailureGraceSeconds: 1.5,
    forges: {
      "hearth-west": {
        temperature: 850,
        target: 1320,
        coolingRate: 12,
        criticalLow: 650,
        criticalHigh: 1495,
        failureGraceSeconds: 10,
      },
      "hearth-east": {
        temperature: 560,
        target: 1000,
        coolingRate: 15,
        criticalLow: 450,
        criticalHigh: 1400,
        failureGraceSeconds: 10,
      },
      "hearth-glass": {
        temperature: 760,
        target: 1160,
        coolingRate: 14,
        criticalLow: 500,
        criticalHigh: 1450,
        failureGraceSeconds: 10,
      },
    },
  },
};
const AWAKENING_TUTORIAL_STEPS = [
  {
    flag: "moved",
    title: "The Awakening Forge · 1/6",
    message:
      "Move with A/D or the arrows; jump with W, Up, or Space. This level's floors are safe.",
  },
  {
    flag: "pumped",
    title: "Step 2 of 6 · Pump",
    message: "Stand near WEST BELLOWS and tap E once to add pressure.",
  },
  {
    flag: "aligned",
    title: "Step 3 of 6 · Align",
    message: "Press 3 to select WEST, then tap Q once until its status reads ALIGNED.",
  },
  {
    flag: "pressureSeen",
    title: "Step 4 of 6 · Follow the flow",
    message:
      "Watch the pressure diagram as the bellows feeds the linked hearths.",
  },
  {
    flag: "tended",
    title: "Step 5 of 6 · Tend a hearth",
    message:
      "Near either hearth, tap E when its pressure reaches 20% to raise its temperature.",
  },
];
const PLATFORMS = [
  { x: 185, y: 530, width: 220 },
  { x: 495, y: 440, width: 220 },
  { x: 815, y: 520, width: 250 },
];
function getLevelPlatforms(level) {
  const platforms = [...PLATFORMS];
  for (
    let currentLevel = 2;
    currentLevel <= Math.min(level, 5);
    currentLevel += 1
  ) {
    platforms.push(...(LEVEL_PLATFORM_ADDITIONS[currentLevel] ?? []));
  }
  return platforms;
}

function createFloorTileLayout(platforms) {
  return [
    ...platforms.flatMap((platform, platformIndex) =>
      Array.from(
        { length: Math.ceil(platform.width / FLOOR_TILE_SIZE) },
        (_, tileIndex) => {
          const x = platform.x + tileIndex * FLOOR_TILE_SIZE;
          return {
            id: `platform-${platformIndex + 1}-tile-${tileIndex + 1}`,
            x,
            y: platform.y,
            width: Math.min(FLOOR_TILE_SIZE, platform.x + platform.width - x),
          };
        },
      ),
    ),
    ...Array.from(
      { length: Math.ceil(GAME_WIDTH / FLOOR_TILE_SIZE) },
      (_, index) => ({
        id: `floor-${index + 1}`,
        x: index * FLOOR_TILE_SIZE,
        y: GROUND_Y,
        width: Math.min(FLOOR_TILE_SIZE, GAME_WIDTH - index * FLOOR_TILE_SIZE),
      }),
    ),
  ];
}
const FLOOR_TILE_LAYOUT = createFloorTileLayout(PLATFORMS);
const UNSTABLE_FLOOR_TILE_IDS = new Set([
  "platform-1-tile-2",
  "platform-3-tile-1",
  "floor-4",
  "floor-8",
  "floor-14",
  "floor-18",
]);
function getUnstableFloorTileIds(level) {
  const tileIds = new Set(UNSTABLE_FLOOR_TILE_IDS);
  for (
    let currentLevel = 2;
    currentLevel <= Math.min(level, 5);
    currentLevel += 1
  ) {
    for (const tileId of LEVEL_UNSTABLE_TILE_ADDITIONS[currentLevel] ?? []) {
      tileIds.add(tileId);
    }
  }
  return tileIds;
}
const FORGE_COLLIDER = { x: 527, y: 482, width: 226, height: 168 };
const EAST_HEARTH_COLLIDER = { x: 885, y: 458, width: 90, height: 62 };
const GLASS_HEARTH_COLLIDER = {
  x: 235,
  y: 462,
  width: 90,
  height: 68,
  unlockLevel: 3,
};
const STATIC_SOLID_COLLIDERS = [
  FORGE_COLLIDER,
  EAST_HEARTH_COLLIDER,
  GLASS_HEARTH_COLLIDER,
  { x: -PLAYER_WIDTH, y: 0, width: PLAYER_WIDTH, height: GAME_HEIGHT },
  { x: GAME_WIDTH, y: 0, width: PLAYER_WIDTH, height: GAME_HEIGHT },
];
const BELLOWS_LAYOUT = [
  {
    id: "bellows-west",
    label: "west bellows",
    x: 74,
    y: 490,
    direction: 1,
    bounds: { x: 30, y: 480, width: 240, height: 170 },
  },
  {
    id: "bellows-center",
    label: "center bellows",
    unlockLevel: 2,
    x: 350,
    y: 575,
    direction: 1,
    bounds: { x: 305, y: 540, width: 170, height: 110 },
  },
  {
    id: "bellows-east",
    label: "east bellows",
    unlockLevel: 2,
    x: GAME_WIDTH - 74,
    y: 490,
    direction: -1,
    bounds: { x: 1010, y: 480, width: 240, height: 170 },
  },
];
const PRESSURE_NODE_LAYOUT = [
  {
    id: "node-west-bellows",
    label: "West",
    type: "bellows",
    bellowsId: "bellows-west",
    capacity: 100,
  },
  {
    id: "node-center-bellows",
    label: "Center",
    type: "bellows",
    bellowsId: "bellows-center",
    capacity: 100,
    unlockLevel: 2,
  },
  {
    id: "node-east-bellows",
    label: "East",
    type: "bellows",
    bellowsId: "bellows-east",
    capacity: 100,
    unlockLevel: 2,
  },
  { id: "node-west-manifold", label: "West manifold", type: "manifold", capacity: 100 },
  { id: "node-east-manifold", label: "East manifold", type: "manifold", capacity: 100 },
  {
    id: "node-hearth-west",
    label: "Crown Hearth",
    type: "hearth",
    hearthId: "hearth-west",
    capacity: 100,
  },
  {
    id: "node-hearth-east",
    label: "Ember Hearth",
    type: "hearth",
    hearthId: "hearth-east",
    capacity: 100,
  },
  {
    id: "node-hearth-glass",
    label: "Glass Hearth",
    type: "hearth",
    hearthId: "hearth-glass",
    capacity: 100,
    unlockLevel: 3,
  },
];
const SYMMETRY_AXIS_LAYOUT = [
  {
    id: "axis-rose-horizontal",
    label: "Rose horizontal",
    shortLabel: "H",
    x: 640,
    y: 250,
    length: 198,
    targetAngle: 0,
    initialAngle: 0,
  },
  {
    id: "axis-rose-vertical",
    label: "Rose vertical",
    shortLabel: "V",
    x: 640,
    y: 250,
    length: 198,
    targetAngle: Math.PI / 2,
    initialAngle: Math.PI / 2,
  },
  {
    id: "axis-west-gate",
    label: "West gate",
    shortLabel: "WEST",
    x: 168,
    y: 412,
    length: 48,
    targetAngle: Math.PI / 2,
    initialAngle: Math.PI / 2 + 0.18,
  },
  {
    id: "axis-east-gate",
    label: "East gate",
    shortLabel: "EAST",
    x: 1112,
    y: 412,
    length: 48,
    targetAngle: Math.PI / 2,
    initialAngle: Math.PI / 2 - 0.18,
  },
];
const PRESSURE_CONNECTION_LAYOUT = [
  {
    id: "west-feed",
    from: "node-west-bellows",
    to: "node-west-manifold",
    axisId: "axis-west-gate",
    route: "local",
  },
  {
    id: "west-crossfeed",
    from: "node-west-bellows",
    to: "node-east-manifold",
    axisId: "axis-west-gate",
    route: "cross",
  },
  {
    id: "center-west-feed",
    from: "node-center-bellows",
    to: "node-west-manifold",
    route: "west",
    unlockLevel: 2,
  },
  {
    id: "center-east-feed",
    from: "node-center-bellows",
    to: "node-east-manifold",
    route: "east",
    unlockLevel: 2,
  },
  {
    id: "east-feed",
    from: "node-east-bellows",
    to: "node-east-manifold",
    axisId: "axis-east-gate",
    route: "local",
    unlockLevel: 2,
  },
  {
    id: "east-crossfeed",
    from: "node-east-bellows",
    to: "node-west-manifold",
    axisId: "axis-east-gate",
    route: "cross",
    unlockLevel: 2,
  },
  {
    id: "manifold-crossflow",
    from: "node-west-manifold",
    to: "node-east-manifold",
    bidirectional: true,
  },
  {
    id: "west-hearth-feed",
    from: "node-west-manifold",
    to: "node-hearth-west",
    bidirectional: true,
  },
  {
    id: "east-hearth-feed",
    from: "node-east-manifold",
    to: "node-hearth-east",
    bidirectional: true,
  },
  {
    id: "glass-west-feed",
    from: "node-west-manifold",
    to: "node-hearth-glass",
    bidirectional: true,
    unlockLevel: 3,
  },
  {
    id: "glass-east-feed",
    from: "node-east-manifold",
    to: "node-hearth-glass",
    bidirectional: true,
    unlockLevel: 3,
  },
];
const INTERACTABLES = [
  {
    id: "hearth-west",
    label: "crown hearth",
    type: "forge",
    bounds: { x: 475, y: 548, width: 330, height: 102 },
  },
  {
    id: "hearth-east",
    label: "ember hearth",
    type: "forge",
    bounds: { x: 825, y: 430, width: 170, height: 90 },
  },
  {
    id: "hearth-glass",
    label: "glass hearth",
    type: "forge",
    unlockLevel: 3,
    bounds: { x: 210, y: 430, width: 140, height: 100 },
  },
  ...BELLOWS_LAYOUT.map(({ id, label, bounds, unlockLevel }) => ({
    id,
    label,
    type: "bellows",
    unlockLevel,
    bounds,
  })),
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
const gameState = {
  status: "menu",
  failureReason: null,
  currentLevel: 1,
  score: 0,
  completion: null,
  player: {
    x: 72,
    y: GROUND_Y - PLAYER_HEIGHT,
    velocityX: 0,
    velocityY: 0,
    facing: 1,
    grounded: true,
    dropThroughPlatformY: null,
    health: 100,
    maxHealth: 100,
  },
  forges: [
    {
      id: "hearth-west",
      label: "Crown Hearth",
      initialTemperature: 620,
      temperature: 620,
      minTemperature: 100,
      maxTemperature: 1500,
      criticalLowTemperature: 250,
      criticalHighTemperature: 1450,
      failureGraceSeconds: 30,
      highFailureGraceSeconds: 30,
      criticalElapsed: 0,
      criticalCondition: null,
      targetTemperature: 900,
      overheatTemperature: 1080,
      coolingRate: 6,
      pressureNodeId: "node-hearth-west",
      status: "insufficient",
    },
    {
      id: "hearth-east",
      label: "Ember Hearth",
      initialTemperature: 280,
      temperature: 280,
      minTemperature: 100,
      maxTemperature: 1500,
      criticalLowTemperature: 150,
      criticalHighTemperature: 1400,
      failureGraceSeconds: 30,
      highFailureGraceSeconds: 30,
      criticalElapsed: 0,
      criticalCondition: null,
      targetTemperature: 520,
      overheatTemperature: 700,
      coolingRate: 9,
      pressureNodeId: "node-hearth-east",
      status: "insufficient",
    },
    {
      id: "hearth-glass",
      label: "Glass Hearth",
      unlockLevel: 3,
      initialTemperature: 360,
      temperature: 360,
      minTemperature: 100,
      maxTemperature: 1500,
      criticalLowTemperature: 240,
      criticalHighTemperature: 1400,
      failureGraceSeconds: 25,
      highFailureGraceSeconds: 25,
      criticalElapsed: 0,
      criticalCondition: null,
      targetTemperature: 620,
      overheatTemperature: 790,
      coolingRate: 8,
      pressureNodeId: "node-hearth-glass",
      status: "insufficient",
    },
  ],
  bellows: BELLOWS_LAYOUT.map((bellows) => ({
    ...bellows,
    isActive: false,
    cooldown: 0,
    compression: 0,
    animationPhase: "idle",
    animationElapsed: 0,
  })),
  forgeNetwork: {
    nodes: PRESSURE_NODE_LAYOUT.map((node) => ({ ...node, pressure: 0 })),
    connections: PRESSURE_CONNECTION_LAYOUT.map((connection) => ({
      ...connection,
      flowRate: 60,
      baseFlowRate: 60,
      routingShare: 1,
      flowAmount: 0,
      flowDirection: 1,
    })),
    connectedForgeIds: ["hearth-west", "hearth-east"],
  },
  symmetryAxes: SYMMETRY_AXIS_LAYOUT.map((axis) => ({
    ...axis,
    angle: axis.initialAngle,
    desiredAngle: axis.initialAngle,
  })),
  selectedSymmetryAxisId: "axis-west-gate",
  platforms: PLATFORMS,
  floorTiles: FLOOR_TILE_LAYOUT.map((tile) => ({
    ...tile,
    condition: UNSTABLE_FLOOR_TILE_IDS.has(tile.id) ? "unstable" : "stable",
    state: "intact",
    triggeredAt: null,
    collapseAt: null,
    collapseStartedAt: null,
    integrity: 100,
  })),
  objectives: [],
  objectiveStage: 1,
  levelMechanics: {
    axisShiftElapsed: 0,
    axisShiftCount: 0,
    nextPressureEventAt: 5,
    finalSyncRemaining: 0,
    randomSeed: 1,
  },
  tutorial: {
    active: false,
    moved: false,
    pumped: false,
    aligned: false,
    pressureStepStartedAt: null,
    pressureSeen: false,
    tended: false,
  },
  timers: {
    countdown: LEVEL_DURATION_SECONDS,
    elapsed: 0,
    interactionMessage: 0,
    animation: 0,
  },
  interaction: { active: null, message: "" },
  feedback: { forgePulse: 0 },
};
const player = gameState.player;
const gameShell = document.querySelector(".game-shell");
const gameHud = document.getElementById("game-hud");
const hudLevel = document.getElementById("hud-level");
const hudScore = document.getElementById("hud-score");
const hudTime = document.getElementById("hud-time");
const hudTimeWarning = document.getElementById("hud-time-warning");
const hudHealthValue = document.getElementById("hud-health-value");
const hudHealthMeter = document.getElementById("hud-health-meter");
const hudObjectiveList = document.getElementById("hud-objective-list");
const hudFloorWarning = document.getElementById("hud-floor-warning");
const levelStageObjective = document.getElementById("level-stage-objective");
const tutorialPanel = document.getElementById("tutorial-panel");
const tutorialHeading = document.getElementById("tutorial-heading");
const tutorialCopy = document.getElementById("tutorial-copy");
const tutorialFeedback = document.getElementById("tutorial-feedback");
const tutorialProgress = document.getElementById("tutorial-progress");
if (
  !(gameShell instanceof HTMLElement) ||
  !(gameHud instanceof HTMLElement) ||
  !(hudLevel instanceof HTMLOutputElement) ||
  !(hudScore instanceof HTMLOutputElement) ||
  !(hudTime instanceof HTMLOutputElement) ||
  !(hudTimeWarning instanceof HTMLElement) ||
  !(hudHealthValue instanceof HTMLOutputElement) ||
  !(hudHealthMeter instanceof HTMLProgressElement) ||
  !(hudObjectiveList instanceof HTMLUListElement) ||
  !(hudFloorWarning instanceof HTMLElement) ||
  !(levelStageObjective instanceof HTMLElement)
) {
  throw new Error("Required game HUD elements were not found.");
}
const menuPanelIds = [
  "main-menu",
  "level-select-menu",
  "instructions-menu",
  "settings-menu",
  "pause-menu",
  "results-menu",
];
const menuPanels = new Map(
  menuPanelIds.map((id) => {
    const panel = document.getElementById(id);
    if (!(panel instanceof HTMLElement)) {
      throw new Error(`Required navigation panel "${id}" was not found.`);
    }
    return [panel.dataset.menuScreen, panel];
  }),
);
const audioVolume = document.getElementById("audio-volume");
const audioVolumeValue = document.getElementById("audio-volume-value");
const audioMuted = document.getElementById("audio-muted");
const audioStatus = document.getElementById("audio-status");
const resultsTitle = document.getElementById("results-title");
const resultsCopy = document.getElementById("results-copy");
const resultsStats = document.getElementById("results-stats");
const nextLevelButton = document.getElementById("next-level-button");
const progressStatus = document.getElementById("progress-status");
if (
  !(audioVolume instanceof HTMLInputElement) ||
  !(audioVolumeValue instanceof HTMLOutputElement) ||
  !(audioMuted instanceof HTMLInputElement) ||
  !(audioStatus instanceof HTMLElement) ||
  !(resultsTitle instanceof HTMLElement) ||
  !(resultsCopy instanceof HTMLElement) ||
  !(resultsStats instanceof HTMLElement) ||
  !(nextLevelButton instanceof HTMLButtonElement) ||
  !(progressStatus instanceof HTMLElement)
) {
  throw new Error("Required menu, audio, or results controls were not found.");
}
const levelSelectButtons = Array.from(
  menuPanels.get("level-select")?.querySelectorAll("button[data-level]") ?? [],
);
if (
  levelSelectButtons.length !== 5 ||
  levelSelectButtons.some((button) => !(button instanceof HTMLButtonElement))
) {
  throw new Error("The level-selection menu must contain five level buttons.");
}
const PROGRESS_STORAGE_KEY = "symmetry-shard-bellows.progress.v1";
let progressStatusMessage = "";
const playerProgress = loadProgress();
updateProgressDisplay();
let currentMenuScreen = "main-menu";
const audioState = {
  context: null,
  masterGain: null,
  musicGain: null,
  effectsGain: null,
  musicTimer: 0,
  musicStep: 0,
  volume: Number(audioVolume.value),
  muted: audioMuted.checked,
  lastWarningAt: -Infinity,
};
if (
  !(tutorialPanel instanceof HTMLElement) ||
  !(tutorialHeading instanceof HTMLElement) ||
  !(tutorialCopy instanceof HTMLElement) ||
  !(tutorialFeedback instanceof HTMLElement) ||
  !(tutorialProgress instanceof HTMLProgressElement)
) {
  throw new Error("Required Level 1 tutorial elements were not found.");
}
const hudObjectiveIndicators = new Map(
  Array.from(hudObjectiveList.querySelectorAll("li[data-objective-id]")).map(
    (row) => {
      const state = row.querySelector(".hud-objective-state");
      if (!(row instanceof HTMLLIElement) || !(state instanceof HTMLElement)) {
        throw new Error("An objective HUD row is missing its status element.");
      }
      return [row.dataset.objectiveId, { row, state }];
    },
  ),
);
const temperaturePanel = document.getElementById("temperature-panel");
const temperatureWarning = document.getElementById("temperature-warning");
if (
  !(temperaturePanel instanceof HTMLElement) ||
  !(temperatureWarning instanceof HTMLElement)
) {
  throw new Error("Required forge temperature indicators were not found.");
}

const forgeIndicators = gameState.forges.map((forge) => {
  const card = document.getElementById(`${forge.id}-card`);
  const value = document.getElementById(`${forge.id}-temperature`);
  const meter = document.getElementById(`${forge.id}-meter`);
  const status = document.getElementById(`${forge.id}-status`);
  if (
    !(card instanceof HTMLElement) ||
    !(value instanceof HTMLOutputElement) ||
    !(meter instanceof HTMLProgressElement) ||
    !(status instanceof HTMLElement)
  ) {
    throw new Error(`Temperature indicators for "${forge.id}" were not found.`);
  }
  return { forge, card, value, meter, status };
});
const pressureNetworkPanel = document.getElementById("pressure-network-panel");
const pressureNetworkDiagram = document.querySelector(".pressure-network-diagram");
const networkLegend = document.getElementById("network-legend");
if (
  !(pressureNetworkPanel instanceof HTMLElement) ||
  !(pressureNetworkDiagram instanceof SVGElement) ||
  !(networkLegend instanceof HTMLElement)
) {
  throw new Error("Required pressure network diagram was not found.");
}

const pressureNodeIndicators = gameState.forgeNetwork.nodes.map((node) => {
  const marker = document.getElementById(`pressure-${node.id}`);
  const value = document.getElementById(`pressure-value-${node.id}`);
  if (!(marker instanceof SVGElement) || !(value instanceof SVGElement)) {
    throw new Error(`Pressure indicators for "${node.id}" were not found.`);
  }
  return { node, marker, value };
});

const pressureConnectionIndicators = gameState.forgeNetwork.connections.map(
  (connection) => {
    const edge = document.getElementById(`pressure-edge-${connection.id}`);
    if (!(edge instanceof SVGElement)) {
      throw new Error(`Pressure path "${connection.id}" was not found.`);
    }
    return { connection, edge };
  },
);
const symmetryAxisIndicators = gameState.symmetryAxes.map((axis, index) => {
  const button = document.getElementById(`symmetry-${axis.id}`);
  const name = document.getElementById(`symmetry-name-${axis.id}`);
  const angle = document.getElementById(`symmetry-angle-${axis.id}`);
  const status = document.getElementById(`symmetry-status-${axis.id}`);
  if (
    !(button instanceof HTMLButtonElement) ||
    !(name instanceof HTMLElement) ||
    !(angle instanceof HTMLElement) ||
    !(status instanceof HTMLElement)
  ) {
    throw new Error(`Symmetry-axis indicators for "${axis.id}" were not found.`);
  }
  button.addEventListener("click", () => selectSymmetryAxis(axis.id));
  return { axis, index, button, name, angle, status };
});

let previousFrameTime = 0;

function defaultProgress() {
  return {
    unlockedLevel: 1,
    completedLevels: [],
    bestScores: {},
    bestTimes: {},
  };
}

function readProgressValues(values) {
  if (values === undefined || values === null) return {};
  if (typeof values !== "object" || Array.isArray(values)) {
    throw new Error("Saved level statistics are invalid.");
  }

  const result = {};
  for (const [levelKey, value] of Object.entries(values)) {
    const level = Number(levelKey);
    if (
      Number.isInteger(level) &&
      level >= 1 &&
      level <= 5 &&
      Number.isFinite(value) &&
      value >= 0
    ) {
      result[level] = value;
    }
  }
  return result;
}

function loadProgress() {
  try {
    const savedProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (savedProgress === null) return defaultProgress();

    const parsed = JSON.parse(savedProgress);
    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      parsed.version !== 1 ||
      !Number.isInteger(parsed.unlockedLevel) ||
      parsed.unlockedLevel < 1 ||
      parsed.unlockedLevel > 5 ||
      !Array.isArray(parsed.completedLevels)
    ) {
      throw new Error("Saved progress has an unsupported format.");
    }

    const completedLevels = Array.from(
      new Set(
        parsed.completedLevels.filter(
          (level) => Number.isInteger(level) && level >= 1 && level <= 5,
        ),
      ),
    ).sort((first, second) => first - second);
    const nextAvailableLevel = completedLevels.reduce(
      (highest, level) => Math.max(highest, Math.min(5, level + 1)),
      1,
    );
    return {
      unlockedLevel: Math.max(parsed.unlockedLevel, nextAvailableLevel),
      completedLevels,
      bestScores: readProgressValues(parsed.bestScores),
      bestTimes: readProgressValues(parsed.bestTimes),
    };
  } catch {
    progressStatusMessage =
      "Saved progress could not be loaded. This browser may block local storage.";
    return defaultProgress();
  }
}

function formatElapsedTime(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

function updateLevelSelectMenu() {
  for (const button of levelSelectButtons) {
    if (!(button instanceof HTMLButtonElement)) continue;
    const level = Number(button.dataset.level);
    const title = button.querySelector("strong");
    const state = button.querySelector(".level-unlock-state");
    if (!(title instanceof HTMLElement) || !(state instanceof HTMLElement)) {
      throw new Error(`Level ${level} is missing its selection details.`);
    }

    const locked = level > playerProgress.unlockedLevel;
    const bestScore = playerProgress.bestScores[level];
    const bestTime = playerProgress.bestTimes[level];
    const record = [
      bestScore === undefined ? "" : `BEST ${bestScore.toLocaleString()} PTS`,
      bestTime === undefined ? "" : formatElapsedTime(bestTime),
    ]
      .filter(Boolean)
      .join(" · ");
    button.disabled = locked;
    button.dataset.locked = String(locked);
    state.textContent = locked
      ? `LOCKED · COMPLETE LEVEL ${level - 1}`
      : playerProgress.completedLevels.includes(level)
        ? `COMPLETED${record ? ` · ${record}` : ""}`
        : "UNLOCKED";
    button.setAttribute(
      "aria-label",
      `${title.textContent}, level ${level}, ${
        locked ? `locked until level ${level - 1} is completed` : "unlocked"
      }${record ? `, ${record}` : ""}`,
    );
  }
}

function updateProgressDisplay() {
  progressStatus.textContent =
    progressStatusMessage ||
    `${playerProgress.completedLevels.length}/5 completed · Level ${playerProgress.unlockedLevel} unlocked`;
  updateLevelSelectMenu();
}

function saveProgress() {
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        unlockedLevel: playerProgress.unlockedLevel,
        completedLevels: playerProgress.completedLevels,
        bestScores: playerProgress.bestScores,
        bestTimes: playerProgress.bestTimes,
      }),
    );
    progressStatusMessage = "";
  } catch {
    progressStatusMessage =
      "Progress could not be saved. This browser may block local storage.";
  }
  updateProgressDisplay();
}

function recordLevelCompletion() {
  const level = gameState.currentLevel;
  const duration = LEVEL_RULES[level].duration;
  const completionTime = Math.max(
    0,
    Math.min(duration, duration - gameState.timers.countdown),
  );
  const remainingTimeBonus = Math.floor(
    Math.max(0, gameState.timers.countdown),
  ) * 10;
  const levelBonus = level * 250;
  gameState.score += levelBonus + remainingTimeBonus;
  gameState.completion = {
    level,
    timeSeconds: completionTime,
    score: gameState.score,
    timeBonus: remainingTimeBonus,
  };

  if (!playerProgress.completedLevels.includes(level)) {
    playerProgress.completedLevels.push(level);
    playerProgress.completedLevels.sort((first, second) => first - second);
  }
  playerProgress.unlockedLevel = Math.max(
    playerProgress.unlockedLevel,
    Math.min(5, level + 1),
  );
  playerProgress.bestScores[level] = Math.max(
    playerProgress.bestScores[level] ?? 0,
    gameState.score,
  );
  playerProgress.bestTimes[level] = Math.min(
    playerProgress.bestTimes[level] ?? duration,
    completionTime,
  );
  saveProgress();
}

function showNavigationScreen(screen, focus = true) {
  currentMenuScreen = screen;
  gameShell.dataset.screen = screen;
  for (const [screenName, panel] of menuPanels) {
    panel.hidden = screenName !== screen;
  }

  if (screen === "game") {
    if (focus) canvas.focus({ preventScroll: true });
    return;
  }

  const panel = menuPanels.get(screen);
  if (!panel) {
    throw new Error(`Navigation screen "${screen}" was not found.`);
  }
  if (!focus) return;
  const focusTarget = panel.querySelector(
    "button:not([hidden]), input:not([hidden])",
  );
  if (focusTarget instanceof HTMLElement) {
    focusTarget.focus({ preventScroll: true });
  }
}

function updateResultsMenu() {
  const won = gameState.status === "won";
  resultsTitle.textContent = won
    ? gameState.currentLevel === 5
      ? "SYMMETRY RESTORED"
      : "FORGE MASTERED"
    : "FORGE SHATTERED";
  resultsCopy.textContent = won
    ? gameState.currentLevel === 5
      ? "Every hearth is synchronized. The rose window shines as one."
      : `Level ${gameState.currentLevel} complete. Continue your journey or replay this level.`
    : gameState.interaction.message || "The forge fell silent. Try again.";
  resultsStats.textContent = gameState.completion
    ? `COMPLETION TIME ${formatElapsedTime(gameState.completion.timeSeconds)} · SCORE ${gameState.completion.score.toLocaleString()}`
    : `SCORE ${gameState.score.toLocaleString()}`;
  nextLevelButton.hidden = !won || gameState.currentLevel >= 5;
  const retryButton = menuPanels
    .get("results")
    ?.querySelector('[data-action="restart"]');
  if (retryButton instanceof HTMLButtonElement) {
    retryButton.textContent = won ? "Replay level" : "Retry level";
  }
}

function synchronizeNavigation() {
  const screen =
    gameState.status === "playing"
      ? "game"
      : gameState.status === "paused"
        ? "pause"
        : ["won", "failed"].includes(gameState.status)
          ? "results"
          : null;
  if (screen && screen !== currentMenuScreen) {
    if (screen === "results") updateResultsMenu();
    showNavigationScreen(screen);
  }
  if (screen === "results") updateResultsMenu();
}

function beginNewGame(level) {
  gameState.score = 0;
  startLevel(level);
  ensureAudio();
}

function handleMenuAction(event) {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button[data-action]");
  if (!(button instanceof HTMLButtonElement)) return;

  switch (button.dataset.action) {
    case "play":
      beginNewGame(1);
      break;
    case "open-levels":
      showNavigationScreen("level-select");
      break;
    case "open-instructions":
      showNavigationScreen("instructions");
      break;
    case "open-settings":
      showNavigationScreen("settings");
      break;
    case "start-level": {
      const level = Number(button.dataset.level);
      if (!Number.isInteger(level) || level < 1 || level > 5) {
        throw new Error("The selected level is invalid.");
      }
      beginNewGame(level);
      break;
    }
    case "main-menu":
      gameState.status = "menu";
      keys.clear();
      player.velocityX = 0;
      player.velocityY = 0;
      gameState.interaction.active = null;
      showNavigationScreen("main-menu");
      break;
    case "resume":
      if (gameState.status === "paused") {
        gameState.status = "playing";
        ensureAudio();
        showNavigationScreen("game", false);
        canvas.focus({ preventScroll: true });
      }
      break;
    case "restart":
      startLevel(gameState.currentLevel);
      ensureAudio();
      break;
    case "next-level":
      if (gameState.status === "won" && gameState.currentLevel < 5) {
        startLevel(gameState.currentLevel + 1);
        ensureAudio();
      }
      break;
  }
}

function setAudioStatus(message) {
  audioStatus.textContent = message;
}

function applyAudioSettings() {
  audioVolumeValue.value = `${Math.round(audioState.volume * 100)}%`;
  if (audioState.context && audioState.masterGain) {
    const now = audioState.context.currentTime;
    audioState.masterGain.gain.cancelScheduledValues(now);
    audioState.masterGain.gain.setValueAtTime(
      audioState.masterGain.gain.value,
      now,
    );
    if (audioState.muted) {
      audioState.masterGain.gain.linearRampToValueAtTime(0, now + 0.015);
    } else {
      audioState.masterGain.gain.setTargetAtTime(
        audioState.volume,
        now,
        0.04,
      );
    }
  }
}

function createAudioTone(
  frequency,
  duration,
  waveform,
  volume,
  destination,
  endFrequency = frequency,
  delay = 0,
) {
  const audioContext = audioState.context;
  if (!audioContext || !destination || duration <= 0) return;

  const startTime = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(Math.max(1, frequency), startTime);
  if (endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, endFrequency),
      startTime + duration,
    );
  }
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(
    Math.max(0.0002, volume),
    startTime + Math.min(0.035, duration / 3),
  );
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(envelope);
  envelope.connect(destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.01);
}

function playBackgroundChord() {
  if (
    !audioState.context ||
    !audioState.musicGain ||
    audioState.context.state !== "running" ||
    audioState.muted
  ) {
    return;
  }

  const chords = [
    [110, 164.81, 220],
    [98, 146.83, 196],
    [130.81, 196, 261.63],
    [87.31, 130.81, 174.61],
  ];
  const chord = chords[audioState.musicStep % chords.length];
  for (const frequency of chord) {
    createAudioTone(
      frequency,
      1.75,
      "sine",
      0.035,
      audioState.musicGain,
    );
  }
  createAudioTone(
    chord[1] * 2,
    0.75,
    "triangle",
    0.025,
    audioState.musicGain,
    chord[1] * 2.03,
    0.25,
  );
  audioState.musicStep += 1;
}

function ensureAudio() {
  if (!audioState.context) {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      setAudioStatus("Web Audio is not supported in this browser.");
      return false;
    }

    const audioContext = new AudioContextConstructor();
    const masterGain = audioContext.createGain();
    const musicGain = audioContext.createGain();
    const effectsGain = audioContext.createGain();
    musicGain.gain.value = 0.7;
    effectsGain.gain.value = 0.8;
    musicGain.connect(masterGain);
    effectsGain.connect(masterGain);
    masterGain.connect(audioContext.destination);
    audioState.context = audioContext;
    audioState.masterGain = masterGain;
    audioState.musicGain = musicGain;
    audioState.effectsGain = effectsGain;
    audioState.musicTimer = window.setInterval(playBackgroundChord, 1800);
    applyAudioSettings();
  }

  if (audioState.context.state !== "running") {
    void audioState.context.resume().then(
      () => {
        applyAudioSettings();
        if (audioState.musicStep === 0) playBackgroundChord();
        setAudioStatus(
          audioState.muted
            ? "Audio muted."
            : "Ambient music and sound effects enabled.",
        );
      },
      () => setAudioStatus("Audio could not start. Check your browser settings."),
    );
  } else {
    setAudioStatus(
      audioState.muted
        ? "Audio muted."
        : "Ambient music and sound effects enabled.",
    );
    if (audioState.musicStep === 0) playBackgroundChord();
  }
  return true;
}

function playGameSound(sound) {
  const destination = audioState.effectsGain;
  if (
    !audioState.context ||
    !destination ||
    audioState.context.state !== "running" ||
    audioState.muted
  ) {
    return;
  }

  switch (sound) {
    case "bellows":
      createAudioTone(190, 0.3, "sawtooth", 0.11, destination, 72);
      break;
    case "forge":
      createAudioTone(440, 0.32, "triangle", 0.09, destination);
      createAudioTone(660, 0.42, "sine", 0.055, destination, 720, 0.08);
      break;
    case "warning": {
      const now = audioState.context.currentTime;
      if (now - audioState.lastWarningAt < 1.2) return;
      audioState.lastWarningAt = now;
      createAudioTone(740, 0.13, "square", 0.045, destination, 600);
      createAudioTone(740, 0.13, "square", 0.045, destination, 600, 0.22);
      break;
    }
    case "crack":
      createAudioTone(820, 0.12, "sawtooth", 0.055, destination, 240);
      break;
    case "collapse":
      createAudioTone(105, 0.35, "triangle", 0.12, destination, 48);
      break;
    case "complete":
      createAudioTone(392, 0.65, "sine", 0.09, destination);
      createAudioTone(494, 0.65, "sine", 0.07, destination, 523, 0.12);
      createAudioTone(587, 0.8, "triangle", 0.06, destination, 659, 0.24);
      break;
    case "failure":
      createAudioTone(330, 0.55, "triangle", 0.09, destination, 165);
      createAudioTone(220, 0.7, "sine", 0.06, destination, 110, 0.16);
      break;
  }
}

function initialize() {
  context.imageSmoothingEnabled = true;
  startLevel(gameState.currentLevel);
  gameState.status = "menu";
  showNavigationScreen("main-menu");
  gameShell.addEventListener("click", handleMenuAction);
  gameShell.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || currentMenuScreen === "game") return;
    const panel = menuPanels.get(currentMenuScreen);
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll("button:not([hidden]), input:not([hidden])"),
    ).filter((element) => element instanceof HTMLElement);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!(first instanceof HTMLElement) || !(last instanceof HTMLElement)) return;
    if (event.shiftKey && (!panel.contains(document.activeElement) || document.activeElement === first)) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      (!panel.contains(document.activeElement) || document.activeElement === last)
    ) {
      event.preventDefault();
      first.focus();
    }
  });
  audioVolume.addEventListener("input", () => {
    audioState.volume = Math.max(0, Math.min(1, Number(audioVolume.value)));
    applyAudioSettings();
  });
  audioMuted.addEventListener("change", () => {
    audioState.muted = audioMuted.checked;
    applyAudioSettings();
    if (audioState.muted) {
      setAudioStatus("Audio muted.");
    } else {
      ensureAudio();
    }
  });
  canvas.addEventListener("pointerdown", () => {
    canvas.focus({ preventScroll: true });
  });

  window.addEventListener("keydown", (event) => {
    if (isEditableTarget(event.target) && event.code !== "Escape") return;

    if (
      event.target instanceof Element &&
      event.target.closest("button") &&
      !["KeyP", "Escape"].includes(event.code)
    ) {
      return;
    }

    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Space",
        "Escape",
      ].includes(event.code) ||
      ["KeyQ", "KeyT", "Digit1", "Digit2", "Digit3", "Digit4"].includes(event.code)
    ) {
      event.preventDefault();
    }

    if (!event.repeat && ["KeyP", "Escape"].includes(event.code)) {
      if (gameState.status === "playing") {
        gameState.status = "paused";
        keys.clear();
        player.velocityX = 0;
        gameState.interaction.active = null;
        showNavigationScreen("pause", false);
      } else if (gameState.status === "paused") {
        gameState.status = "playing";
        ensureAudio();
        showNavigationScreen("game", false);
        canvas.focus({ preventScroll: true });
      } else if (
        event.code === "Escape" &&
        gameState.status === "menu" &&
        currentMenuScreen !== "main-menu"
      ) {
        showNavigationScreen("main-menu");
      } else if (
        event.code === "Escape" &&
        ["won", "failed"].includes(gameState.status)
      ) {
        gameState.status = "menu";
        showNavigationScreen("main-menu");
      }
      return;
    }

    if (
      !event.repeat &&
      event.code === "KeyR" &&
      ["won", "failed"].includes(gameState.status)
    ) {
      startLevel(gameState.currentLevel);
      return;
    }

    if (
      !event.repeat &&
      event.code === "Enter" &&
      gameState.status === "failed"
    ) {
      startLevel(gameState.currentLevel);
      return;
    }

    if (
      !event.repeat &&
      event.code === "Enter" &&
      gameState.status === "won" &&
      gameState.currentLevel < 5
    ) {
      startLevel(gameState.currentLevel + 1);
      return;
    }

    if (gameState.status !== "playing") return;

    if (event.repeat || keys.has(event.code)) return;

    const axisIndex = Number(event.code.slice(-1)) - 1;
    if (
      event.code.startsWith("Digit") &&
      axisIndex >= 0 &&
      axisIndex < gameState.symmetryAxes.length
    ) {
      selectSymmetryAxis(gameState.symmetryAxes[axisIndex].id);
      return;
    }

    if (["KeyQ", "KeyT"].includes(event.code)) {
      rotateSelectedSymmetryAxis(event.code === "KeyQ" ? -1 : 1);
      return;
    }

    if (["KeyA", "KeyD", "ArrowLeft", "ArrowRight"].includes(event.code)) {
      keys.add(event.code);
      if (gameState.tutorial.active) gameState.tutorial.moved = true;
      return;
    }

    if (["KeyW", "ArrowUp", "Space"].includes(event.code)) {
      keys.add(event.code);
      if (!player.grounded) return;
      player.velocityY = JUMP_VELOCITY;
      player.grounded = false;
      if (gameState.tutorial.active) gameState.tutorial.moved = true;
      return;
    }

    if (["KeyS", "ArrowDown"].includes(event.code)) {
      keys.add(event.code);
      dropThroughPlatform();
      return;
    }

    if (event.code === "KeyE") {
      keys.add(event.code);
      if (gameState.interaction.active) {
        interactWith(gameState.interaction.active);
      }
    }
  });

  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", () => keys.clear());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    keys.clear();
    if (gameState.status === "playing") {
      gameState.status = "paused";
      player.velocityX = 0;
      gameState.interaction.active = null;
      showNavigationScreen("pause", false);
    }
  });
}

function isEditableTarget(target) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
  );
}

function dropThroughPlatform() {
  if (!player.grounded) return;

  const platform = gameState.floorTiles.find(
    (tile) =>
      tile.y < GROUND_Y &&
      tile.state !== "collapsing" &&
      tile.state !== "collapsed" &&
      Math.abs(player.y + PLAYER_HEIGHT - tile.y) <= 1 &&
      horizontalOverlap(playerBounds(), tile),
  );
  if (!platform) return;

  player.dropThroughPlatformY = platform.y;
  player.y += 1;
  player.velocityY = 60;
  player.grounded = false;
}

function startLevel(level) {
  gameState.currentLevel = level;
  gameState.status = "playing";
  gameState.failureReason = null;
  gameState.completion = null;
  const rules = LEVEL_RULES[Math.min(Math.max(1, level), 5)];
  const unstableTileIds = getUnstableFloorTileIds(level);
  gameState.platforms = getLevelPlatforms(level);
  gameState.floorTiles = createFloorTileLayout(gameState.platforms).map((tile) => ({
    ...tile,
    condition:
      level === AWAKENING_LEVEL || !unstableTileIds.has(tile.id)
        ? "stable"
        : "unstable",
    state: "intact",
    triggeredAt: null,
    collapseAt: null,
    collapseStartedAt: null,
    integrity: 100,
  }));
  gameState.forgeNetwork.connectedForgeIds = getActiveForges().map(
    (forge) => forge.id,
  );
  gameState.objectiveStage = 1;
  gameState.levelMechanics = {
    axisShiftElapsed: 0,
    axisShiftCount: 0,
    nextPressureEventAt: 5,
    finalSyncRemaining: 0,
    randomSeed: (0x9e3779b9 ^ level) >>> 0,
  };
  gameState.player.x = 72;
  gameState.player.y = GROUND_Y - PLAYER_HEIGHT;
  gameState.player.velocityX = 0;
  gameState.player.velocityY = 0;
  gameState.player.facing = 1;
  gameState.player.grounded = true;
  gameState.player.dropThroughPlatformY = null;
  gameState.player.health = gameState.player.maxHealth;
  for (const bellows of gameState.bellows) {
    bellows.isActive = false;
    bellows.cooldown = 0;
    bellows.compression = 0;
    bellows.animationPhase = "idle";
    bellows.animationElapsed = 0;
  }
  for (const node of gameState.forgeNetwork.nodes) {
    node.pressure = 0;
  }
  for (const connection of gameState.forgeNetwork.connections) {
    connection.flowAmount = 0;
    connection.flowDirection = 1;
  }
  for (const axis of gameState.symmetryAxes) {
    const levelStartAngle =
      level === AWAKENING_LEVEL
        ? axis.id === "axis-west-gate"
          ? axis.targetAngle + (9 * Math.PI) / 180
          : axis.targetAngle
        : axis.initialAngle;
    axis.angle = levelStartAngle;
    axis.desiredAngle = levelStartAngle;
  }
  gameState.selectedSymmetryAxisId = "axis-west-gate";
  gameState.tutorial = {
    active: level === AWAKENING_LEVEL,
    moved: false,
    pumped: false,
    aligned: false,
    pressureStepStartedAt: null,
    pressureSeen: false,
    tended: false,
  };
  for (const forge of gameState.forges) {
    const settings = rules.forges[forge.id];
    if (!settings) {
      forge.temperature = forge.initialTemperature;
      forge.status = "insufficient";
      forge.criticalElapsed = 0;
      forge.criticalCondition = null;
      continue;
    }
    forge.temperature = settings.temperature;
    forge.coolingRate = settings.coolingRate;
    forge.targetTemperature = settings.target;
    forge.criticalLowTemperature = settings.criticalLow;
    forge.criticalHighTemperature = settings.criticalHigh;
    forge.failureGraceSeconds = settings.failureGraceSeconds;
    forge.highFailureGraceSeconds = rules.highFailureGraceSeconds;
    forge.criticalElapsed = 0;
    forge.criticalCondition = null;
    forge.overheatTemperature = Math.min(
      forge.maxTemperature,
      settings.target + rules.overheatMargin,
    );
  }
  updatePressureRouting();
  gameState.timers.countdown = rules.duration;
  gameState.timers.elapsed = 0;
  gameState.timers.interactionMessage = 0;
  gameState.feedback.forgePulse = 0;
  gameState.interaction.active = null;
  gameState.interaction.message = "";
  gameState.objectives = getActiveForges().map((forge) => ({
    id: forge.id,
    label: `Heat the ${forge.label.toLowerCase()}`,
    completed: false,
  }));
  keys.clear();
  updateForgeTemperatures(0);
  updateObjectives();
  showNavigationScreen("game");
}

function interactWith(interactable) {
  if (interactable.type === "bellows") {
    activateBellows(interactable.id);
    return;
  }

  tendForge(interactable.id);
}

function tendForge(forgeId) {
  const forge = gameState.forges.find((item) => item.id === forgeId);
  if (
    gameState.status !== "playing" ||
    !forge ||
    !gameState.forgeNetwork.connectedForgeIds.includes(forgeId) ||
    !INTERACTABLES.some(
      (item) =>
        item.id === forgeId &&
        item.type === "forge" &&
        intersectsAABB(playerBounds(), item.bounds),
    )
  ) {
    return;
  }

  if (forge.status === "overheating") {
    gameState.interaction.message = `${forge.label} is overheated. Let it cool first.`;
    gameState.timers.interactionMessage = 2.2;
    return;
  }

  const hearthNode = getPressureNode(forge.pressureNodeId);
  if (!hearthNode) return;
  const pressure = hearthNode.pressure;
  if (pressure < 20) {
    gameState.interaction.message = `The ${forge.label} needs more bellows pressure.`;
    gameState.timers.interactionMessage = 2.2;
    return;
  }

  const temperatureIncrease = 40 + pressure * 0.8;
  forge.temperature = Math.min(
    forge.maxTemperature,
    forge.temperature + temperatureIncrease,
  );
  playGameSound("forge");
  consumeForgePressure(forge.pressureNodeId, 12);
  gameState.score += 10;
  gameState.feedback.forgePulse = 1;
  gameState.interaction.message = `${forge.label} surges to ${Math.round(forge.temperature)} C.`;
  gameState.timers.interactionMessage = 2.2;
  if (gameState.tutorial.active) gameState.tutorial.tended = true;
  updateForgeTemperatures(0);
  updateObjectives();
}

function activateBellows(bellowsId) {
  const bellows = gameState.bellows.find((item) => item.id === bellowsId);
  const sourceNode = bellows ? getBellowsPressureNode(bellows) : null;
  if (
    gameState.status !== "playing" ||
    !bellows ||
    (bellows.unlockLevel ?? 1) > gameState.currentLevel ||
    !sourceNode ||
    !gameState.forgeNetwork.connections.some(
      (connection) => connection.from === sourceNode.id,
    ) ||
    !INTERACTABLES.some(
      (item) =>
        item.id === bellowsId &&
        item.type === "bellows" &&
        intersectsAABB(playerBounds(), item.bounds),
    )
  ) {
    return;
  }

  if (bellows.isActive || bellows.cooldown > 0) {
    gameState.interaction.message = `${bellows.label} is resetting.`;
    gameState.timers.interactionMessage = 1.4;
    return;
  }

  if (sourceNode.pressure >= sourceNode.capacity) {
    gameState.interaction.message = `${bellows.label} is fully pressurized.`;
    gameState.timers.interactionMessage = 1.8;
    return;
  }

  bellows.isActive = true;
  bellows.cooldown = 0.65;
  bellows.animationPhase = "compress";
  bellows.animationElapsed = 0;
  playGameSound("bellows");
  if (gameState.tutorial.active) gameState.tutorial.pumped = true;
  gameState.interaction.message = `${bellows.label} compressing...`;
  gameState.timers.interactionMessage = 1.8;
}

function updateBellows(deltaTime) {
  for (const bellows of gameState.bellows) {
    if ((bellows.unlockLevel ?? 1) > gameState.currentLevel) continue;
    bellows.cooldown = Math.max(0, bellows.cooldown - deltaTime);
    if (bellows.animationPhase === "idle") continue;

    bellows.animationElapsed += deltaTime;
    if (bellows.animationPhase === "compress") {
      bellows.compression = Math.min(1, bellows.animationElapsed / 0.16);
      if (bellows.animationElapsed >= 0.16) {
        const sourceNode = getBellowsPressureNode(bellows);
        const availableCapacity = sourceNode
          ? sourceNode.capacity - sourceNode.pressure
          : 0;
        const generatedPressure = Math.max(0, Math.min(30, availableCapacity));
        if (sourceNode) {
          sourceNode.pressure = clampPressure(
            sourceNode.pressure + generatedPressure,
            sourceNode.capacity,
          );
        }
        if (generatedPressure > 0) {
          gameState.score += Math.floor(generatedPressure / 10);
          gameState.interaction.message =
            `${bellows.label} sent ${generatedPressure}% pressure to the forge.`;
          gameState.timers.interactionMessage = 1.8;
        }
        bellows.animationPhase = "expand";
        bellows.animationElapsed -= 0.16;
      }
    } else {
      bellows.compression = Math.max(0, 1 - bellows.animationElapsed / 0.32);
      if (bellows.animationElapsed >= 0.32) {
        bellows.animationPhase = "idle";
        bellows.animationElapsed = 0;
        bellows.compression = 0;
        bellows.isActive = false;
      }
    }
  }
}

function getPressureNode(nodeId) {
  return gameState.forgeNetwork.nodes.find((node) => node.id === nodeId) ?? null;
}

function getSymmetryAxis(axisId) {
  return gameState.symmetryAxes.find((axis) => axis.id === axisId) ?? null;
}

function selectSymmetryAxis(axisId) {
  if (gameState.status !== "playing" || !getSymmetryAxis(axisId)) return;
  gameState.selectedSymmetryAxisId = axisId;
}

function rotateSelectedSymmetryAxis(direction) {
  const axis = getSymmetryAxis(gameState.selectedSymmetryAxisId);
  if (
    gameState.status !== "playing" ||
    !axis ||
    !Number.isFinite(direction) ||
    direction === 0
  ) {
    return;
  }
  axis.desiredAngle = normalizeAxisAngle(
    axis.desiredAngle + Math.sign(direction) * (5 * Math.PI) / 180,
  );
}

function normalizeAxisAngle(angle) {
  return ((angle % Math.PI) + Math.PI) % Math.PI;
}

function getAxisAlignmentError(axis) {
  return getAxisAngleDelta(axis.angle, axis.targetAngle);
}

function getAxisAngleDelta(angle, targetAngle) {
  const error = normalizeAxisAngle(angle - targetAngle);
  return error > Math.PI / 2 ? error - Math.PI : error;
}

function isAxisAligned(axis) {
  return Math.abs(getAxisAlignmentError(axis)) <= (5 * Math.PI) / 180;
}

function updateSymmetryAxes(deltaTime) {
  const maxRotation = 2.8 * deltaTime;
  for (const axis of gameState.symmetryAxes) {
    const difference = getAxisAngleDelta(axis.desiredAngle, axis.angle);
    const step = Math.max(-maxRotation, Math.min(maxRotation, difference));
    axis.angle = normalizeAxisAngle(axis.angle + step);
    if (Math.abs(difference) <= maxRotation) {
      axis.angle = axis.desiredAngle;
    }
  }
}

function getActiveForges() {
  return gameState.forges.filter(
    (forge) => (forge.unlockLevel ?? 1) <= gameState.currentLevel,
  );
}

function nextLevelRandom() {
  const mechanics = gameState.levelMechanics;
  mechanics.randomSeed =
    (Math.imul(mechanics.randomSeed, 1664525) + 1013904223) >>> 0;
  return mechanics.randomSeed / 0x100000000;
}

function updateLevelMechanics(deltaTime) {
  const level = gameState.currentLevel;
  if (level < 3) return;

  const mechanics = gameState.levelMechanics;
  const shiftInterval = level >= 5 ? 1.8 : level === 4 ? 4.5 : 12;
  if (level === 5 && gameState.objectiveStage === 2) {
    mechanics.axisShiftElapsed = 0;
  } else {
    mechanics.axisShiftElapsed += deltaTime;
  }
  if (mechanics.axisShiftElapsed >= shiftInterval) {
    mechanics.axisShiftElapsed -= shiftInterval;
    if (level === 3) {
      const axisIds = [
        "axis-west-gate",
        "axis-east-gate",
        "axis-rose-horizontal",
        "axis-rose-vertical",
      ];
      const axis = getSymmetryAxis(
        axisIds[mechanics.axisShiftCount % axisIds.length],
      );
      if (axis) {
        const direction = mechanics.axisShiftCount % 2 === 0 ? 1 : -1;
        axis.desiredAngle = normalizeAxisAngle(
          axis.desiredAngle + (direction * 10 * Math.PI) / 180,
        );
      }
    } else if (level === 5) {
      const axis = gameState.symmetryAxes[
        mechanics.axisShiftCount % gameState.symmetryAxes.length
      ];
      const sweep = Math.floor(
        mechanics.axisShiftCount / gameState.symmetryAxes.length,
      );
      const direction = sweep % 2 === 0 ? 1 : -1;
      const degrees = 18 + Math.floor(nextLevelRandom() * 9);
      axis.desiredAngle = normalizeAxisAngle(
        axis.desiredAngle + (direction * degrees * Math.PI) / 180,
      );
      if (
        mechanics.axisShiftCount > 0 &&
        mechanics.axisShiftCount % gameState.symmetryAxes.length === 0
      ) {
        gameState.interaction.message = "The rose axes reversed rotation!";
        gameState.timers.interactionMessage = 2.2;
      }
    } else {
      const axis = gameState.symmetryAxes[
        Math.floor(nextLevelRandom() * gameState.symmetryAxes.length)
      ];
      const direction = nextLevelRandom() < 0.5 ? -1 : 1;
      const degrees = 18 + Math.floor(nextLevelRandom() * 16);
      axis.desiredAngle = normalizeAxisAngle(
        axis.desiredAngle + (direction * degrees * Math.PI) / 180,
      );
      gameState.interaction.message = `${axis.label} shifted. Realign to restore pressure flow.`;
      gameState.timers.interactionMessage = 2.2;
    }
    mechanics.axisShiftCount += 1;
  }

  if (level < 4 || gameState.timers.elapsed < mechanics.nextPressureEventAt) {
    return;
  }

  const bellowsNodes = gameState.bellows
    .filter((bellows) => (bellows.unlockLevel ?? 1) <= level)
    .map((bellows) => getBellowsPressureNode(bellows))
    .filter((node) => node !== null);
  let surge = nextLevelRandom() < 0.5;
  let candidates = bellowsNodes.filter((node) =>
    surge ? node.pressure < node.capacity : node.pressure > 0,
  );
  if (candidates.length === 0) {
    surge = !surge;
    candidates = bellowsNodes.filter((node) =>
      surge ? node.pressure < node.capacity : node.pressure > 0,
    );
  }
  if (candidates.length > 0) {
    const node = candidates[Math.floor(nextLevelRandom() * candidates.length)];
    const amount = 8 + Math.floor(nextLevelRandom() * 13);
    const previousPressure = node.pressure;
    node.pressure = clampPressure(
      node.pressure + (surge ? amount : -amount),
      node.capacity,
    );
    const pressureChange = Math.round(node.pressure - previousPressure);
    gameState.interaction.message =
      pressureChange === 0
        ? `${node.label} pressure held steady.`
        : `${node.label} pressure ${surge ? "surged" : "vented"} ${
            Math.abs(pressureChange)
          }%.`;
    gameState.timers.interactionMessage = 2.2;
  }
  mechanics.nextPressureEventAt =
    gameState.timers.elapsed +
    (level >= 5 ? 3 + nextLevelRandom() * 2 : 5 + nextLevelRandom() * 4);
}

function getBellowsPressureNode(bellows) {
  return gameState.forgeNetwork.nodes.find(
    (node) => node.type === "bellows" && node.bellowsId === bellows.id,
  ) ?? null;
}

function getHearthPressure(forge) {
  return getPressureNode(forge.pressureNodeId)?.pressure ?? 0;
}

function clampPressure(value, capacity) {
  const safeCapacity = Number.isFinite(capacity) ? Math.max(0, capacity) : 0;
  return Number.isFinite(value)
    ? Math.max(0, Math.min(safeCapacity, value))
    : 0;
}

function consumeForgePressure(nodeId, amount) {
  const node = getPressureNode(nodeId);
  if (!node || !Number.isFinite(amount) || amount <= 0) return;
  node.pressure = clampPressure(node.pressure - amount, node.capacity);
}

function failGame(reason, message) {
  gameState.status = "failed";
  gameState.failureReason = reason;
  gameState.interaction.active = null;
  gameState.interaction.message = message;
  gameState.timers.interactionMessage = 0;
  keys.clear();
  player.velocityX = 0;
  player.velocityY = 0;
  playGameSound("failure");
}

function updatePressureNetwork(deltaTime) {
  updatePressureRouting();
  const elapsed = Number.isFinite(deltaTime) ? Math.max(0, deltaTime) : 0;
  for (const node of gameState.forgeNetwork.nodes) {
    node.pressure = clampPressure(node.pressure, node.capacity);
  }

  for (const connection of gameState.forgeNetwork.connections) {
    connection.flowAmount = 0;
    connection.flowDirection = 1;
    if ((connection.unlockLevel ?? 1) > gameState.currentLevel) continue;
    const from = getPressureNode(connection.from);
    const to = getPressureNode(connection.to);
    if (!from || !to || from === to || elapsed === 0) continue;

    let source = from;
    let destination = to;
    let pressureDifference = from.pressure - to.pressure;
    if (connection.bidirectional) {
      if (Math.abs(pressureDifference) < 0.01) continue;
      if (pressureDifference < 0) {
        source = to;
        destination = from;
        pressureDifference = -pressureDifference;
        connection.flowDirection = -1;
      }
    } else if (pressureDifference <= 0) {
      continue;
    }

    const pressureToBalance = connection.bidirectional
      ? pressureDifference / 2
      : source.pressure;
    const transferable = Math.min(
      source.pressure,
      Math.max(0, destination.capacity - destination.pressure),
      pressureToBalance,
      connection.flowRate * elapsed,
    );
    if (!(transferable > 0) || !Number.isFinite(transferable)) continue;

    source.pressure = clampPressure(
      source.pressure - transferable,
      source.capacity,
    );
    destination.pressure = clampPressure(
      destination.pressure + transferable,
      destination.capacity,
    );
    connection.flowAmount = transferable;
  }
}

function updatePressureRouting() {
  const westAxis = getSymmetryAxis("axis-west-gate");
  const eastAxis = getSymmetryAxis("axis-east-gate");
  const horizontalAxis = getSymmetryAxis("axis-rose-horizontal");
  const verticalAxis = getSymmetryAxis("axis-rose-vertical");
  if (!westAxis || !eastAxis || !horizontalAxis || !verticalAxis) {
    throw new Error("The forge pressure network requires all four symmetry axes.");
  }

  const westError = getAxisAlignmentError(westAxis);
  const eastError = getAxisAlignmentError(eastAxis);
  const westCrossShare = Math.sin(Math.abs(westError)) ** 2;
  const eastCrossShare = Math.sin(Math.abs(eastError)) ** 2;
  const sideEfficiency = (error) =>
    1 - 0.65 * (Math.abs(error) / (Math.PI / 2));
  setPressureRoute("west-feed", 1 - westCrossShare, sideEfficiency(westError));
  setPressureRoute("west-crossfeed", westCrossShare, sideEfficiency(westError));
  setPressureRoute("east-feed", 1 - eastCrossShare, sideEfficiency(eastError));
  setPressureRoute("east-crossfeed", eastCrossShare, sideEfficiency(eastError));

  const horizontalError = getAxisAlignmentError(horizontalAxis);
  const verticalError = getAxisAlignmentError(verticalAxis);
  const westShare = Math.max(
    0,
    Math.min(
      1,
      0.5 +
        0.25 * Math.sin(horizontalError) -
        0.25 * Math.sin(verticalError),
    ),
  );
  const roseEfficiency = Math.max(
    0.25,
    1 -
      0.65 *
        ((Math.abs(horizontalError) + Math.abs(verticalError)) / Math.PI),
  );
  setPressureRoute("center-west-feed", westShare, roseEfficiency);
  setPressureRoute("center-east-feed", 1 - westShare, roseEfficiency);
}

function setPressureRoute(connectionId, share, efficiency) {
  const connection = gameState.forgeNetwork.connections.find(
    (item) => item.id === connectionId,
  );
  if (!connection) {
    throw new Error(`Pressure route "${connectionId}" was not found.`);
  }
  connection.routingShare = Math.max(0, Math.min(1, share));
  connection.flowRate =
    connection.baseFlowRate * connection.routingShare * efficiency;
}

function updateForgeTemperatures(deltaTime) {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) {
    failGame(
      "temperature-system",
      "Invalid forge timing data. Press R to restart this level.",
    );
    return;
  }

  for (const forge of getActiveForges()) {
    const values = [
      forge.temperature,
      forge.minTemperature,
      forge.maxTemperature,
      forge.criticalLowTemperature,
      forge.criticalHighTemperature,
      forge.targetTemperature,
      forge.overheatTemperature,
      forge.coolingRate,
      forge.failureGraceSeconds,
      forge.highFailureGraceSeconds,
      forge.criticalElapsed,
    ];
    const validConfiguration =
      values.every(Number.isFinite) &&
      forge.minTemperature < forge.maxTemperature &&
      forge.temperature >= forge.minTemperature &&
      forge.temperature <= forge.maxTemperature &&
      forge.minTemperature <= forge.criticalLowTemperature &&
      forge.criticalLowTemperature < forge.targetTemperature &&
      forge.targetTemperature < forge.overheatTemperature &&
      forge.overheatTemperature < forge.criticalHighTemperature &&
      forge.criticalHighTemperature <= forge.maxTemperature &&
      forge.coolingRate >= 0 &&
      forge.failureGraceSeconds > 0 &&
      forge.highFailureGraceSeconds > 0 &&
      forge.criticalElapsed >= 0;
    if (!validConfiguration) {
      failGame(
        "temperature-system",
        `${forge.label} temperature controls are unstable. Press R to restart.`,
      );
      return;
    }

    const cooledTemperature =
      forge.temperature - forge.coolingRate * deltaTime;
    if (!Number.isFinite(cooledTemperature)) {
      failGame(
        "temperature-system",
        `${forge.label} produced an invalid temperature. Press R to restart.`,
      );
      return;
    }
    forge.temperature = Math.max(
      forge.minTemperature,
      Math.min(
        forge.maxTemperature,
        cooledTemperature,
      ),
    );
    if (forge.temperature >= forge.overheatTemperature) {
      forge.status = "overheating";
    } else if (forge.temperature < forge.targetTemperature) {
      forge.status = "insufficient";
    } else {
      forge.status = "ready";
    }

    const criticalCondition =
      forge.criticalCondition === "high" &&
      forge.temperature >= forge.overheatTemperature
        ? "high"
        : forge.temperature < forge.criticalLowTemperature
        ? "low"
        : forge.temperature >= forge.criticalHighTemperature
          ? "high"
          : null;
    if (criticalCondition === null) {
      forge.criticalCondition = null;
      forge.criticalElapsed = 0;
      continue;
    }
    if (forge.criticalCondition !== criticalCondition) {
      forge.criticalCondition = criticalCondition;
      forge.criticalElapsed = 0;
      if (criticalCondition !== null) playGameSound("warning");
    }
    const criticalGrace =
      criticalCondition === "high"
        ? forge.highFailureGraceSeconds
        : forge.failureGraceSeconds;
    forge.criticalElapsed += deltaTime;
    if (forge.criticalElapsed >= criticalGrace) {
      const cause =
        criticalCondition === "low" ? "critically cold" : "critically hot";
      failGame(
        "critical-temperature",
        `${forge.label} is ${cause}. Press R to restart this level.`,
      );
      return;
    }
  }
}

function updateTemperatureIndicators() {
  const activeForges = getActiveForges();
  temperaturePanel.dataset.forgeCount = String(activeForges.length);
  const systemFault = gameState.failureReason === "temperature-system";
  for (const indicator of forgeIndicators) {
    const { forge, card, value, meter, status } = indicator;
    const active = (forge.unlockLevel ?? 1) <= gameState.currentLevel;
    card.hidden = !active;
    if (!active) continue;
    const validReading = Number.isFinite(forge.temperature);
    value.value = validReading ? `${Math.round(forge.temperature)} °C` : "FAULT";
    meter.max =
      Number.isFinite(forge.maxTemperature) && forge.maxTemperature > 0
        ? forge.maxTemperature
        : 1500;
    meter.value = validReading ? forge.temperature : 0;
    card.dataset.heatState =
      systemFault || !validReading ? "overheating" : forge.status;
    card.dataset.criticalState =
      systemFault || !validReading ? "high" : forge.criticalCondition ?? "normal";
    if (systemFault) {
      status.textContent = "SYSTEM FAULT · RESTART LEVEL";
      continue;
    }
    if (forge.criticalCondition) {
      const criticalGrace =
        forge.criticalCondition === "high"
          ? forge.highFailureGraceSeconds
          : forge.failureGraceSeconds;
      const remaining = Math.max(
        0,
        criticalGrace - forge.criticalElapsed,
      );
      status.textContent = `CRITICAL ${forge.criticalCondition.toUpperCase()} · FAILURE IN ${remaining.toFixed(1)}s`;
    } else {
      status.textContent =
        forge.status === "overheating"
          ? `OVERHEATING · Cool below ${forge.overheatTemperature} °C`
          : forge.status === "insufficient"
            ? `INSUFFICIENT · Target ${forge.targetTemperature} °C`
            : `READY · Target ${forge.targetTemperature} °C`;
    }
  }

  if (systemFault) {
    temperaturePanel.dataset.alert = "critical";
    temperatureWarning.hidden = false;
    temperatureWarning.textContent =
      "Forge temperature system fault. Restart this level.";
    return;
  }

  const criticalForges = activeForges.filter(
    (forge) => forge.criticalCondition !== null,
  );
  const overheatedForges = activeForges.filter(
    (forge) => forge.status === "overheating",
  );
  temperaturePanel.dataset.alert = criticalForges.length
    ? "critical"
    : overheatedForges.length
      ? "overheating"
      : "";
  temperatureWarning.hidden =
    criticalForges.length === 0 && overheatedForges.length === 0;
  if (criticalForges.length > 0) {
    temperatureWarning.textContent =
      `CRITICAL · ${criticalForges
        .map(
          (forge) =>
            `${forge.label} ${forge.criticalCondition === "low" ? "too cold" : "overheating"}`,
        )
        .join(", ")} · see hearth countdowns`;
  } else {
    temperatureWarning.textContent = overheatedForges.length
      ? `Overheating: ${overheatedForges
          .map((forge) => forge.label)
          .join(", ")}`
      : "";
  }
}

function updatePressureIndicators() {
  for (const indicator of pressureNodeIndicators) {
    const { node, marker, value } = indicator;
    const active = (node.unlockLevel ?? 1) <= gameState.currentLevel;
    const nodeGroup = marker.closest("g");
    if (nodeGroup) nodeGroup.style.display = active ? "" : "none";
    if (!active) continue;
    const ratio = node.capacity > 0 ? node.pressure / node.capacity : 0;
    const level = ratio >= 0.75 ? "high" : ratio > 0 ? "active" : "empty";
    marker.dataset.pressureState = level;
    value.textContent = `${Math.round(node.pressure)}%`;
    value.setAttribute(
      "aria-label",
      `${node.label}: ${Math.round(node.pressure)} percent pressure`,
    );
  }

  for (const indicator of pressureConnectionIndicators) {
    const { connection, edge } = indicator;
    const active = (connection.unlockLevel ?? 1) <= gameState.currentLevel;
    edge.style.display = active ? "" : "none";
    if (!active) continue;
    const flowing = connection.flowAmount > 0.01;
    edge.classList.toggle("is-flowing", flowing);
    edge.classList.toggle("is-routed", connection.routingShare > 0.01);
    edge.dataset.flowDirection = String(connection.flowDirection);
  }

  const activeForges = getActiveForges();
  const activeBellows = gameState.bellows.filter(
    (bellows) => (bellows.unlockLevel ?? 1) <= gameState.currentLevel,
  );
  const hearthPressures = activeForges
    .map(
      (forge) =>
        `${forge.label} ${Math.round(getHearthPressure(forge))}%`,
    )
    .join(", ");
  pressureNetworkPanel.setAttribute(
    "aria-label",
    `Pressure network with ${activeBellows.length} bellows and ${
      activeForges.length
    } hearths. ${hearthPressures}.`,
  );
  pressureNetworkDiagram.setAttribute(
    "aria-label",
    `${activeBellows.length} bellows feed two interconnected manifolds and ${activeForges.length} hearths`,
  );
  networkLegend.textContent = `${
    activeBellows.length === 1 ? "W" : "W / C / E"
  } bellows · M manifolds · H hearths`;
}

function updateSymmetryIndicators() {
  for (const indicator of symmetryAxisIndicators) {
    const { axis, index, button, name, angle, status } = indicator;
    const aligned = isAxisAligned(axis);
    const degrees = Math.round((normalizeAxisAngle(axis.angle) * 180) / Math.PI);
    button.dataset.alignment = aligned ? "aligned" : "misaligned";
    name.textContent = `${index + 1} ${axis.shortLabel}`;
    button.setAttribute(
      "aria-pressed",
      String(gameState.selectedSymmetryAxisId === axis.id),
    );
    button.setAttribute(
      "aria-label",
      `${index + 1}: ${axis.label}, ${degrees} degrees, ${
        aligned ? "aligned" : "misaligned"
      }`,
    );
    angle.textContent = `${degrees}°`;
    status.textContent = aligned ? "ALIGNED" : "MISALIGNED";
  }
}

function updateObjectives(deltaTime = 0) {
  if (gameState.status !== "playing") return;
  for (const objective of gameState.objectives) {
    const forge = gameState.forges.find((item) => item.id === objective.id);
    if (!forge) {
      throw new Error(`Forge for objective "${objective.id}" was not found.`);
    }
    objective.completed =
      forge.temperature >= forge.targetTemperature &&
      forge.status === "ready";
  }
  if (gameState.currentLevel === 4 && gameState.objectiveStage === 1) {
    const sideGatesAligned = ["axis-west-gate", "axis-east-gate"].every(
      (axisId) => {
        const axis = getSymmetryAxis(axisId);
        return axis !== null && isAxisAligned(axis);
      },
    );
    if (sideGatesAligned) {
      gameState.objectiveStage = 2;
      gameState.interaction.message =
        "Stage 1 complete. Keep all three hearths within their target ranges.";
      gameState.timers.interactionMessage = 2.2;
    }
  }

  if (gameState.currentLevel === 5) {
    const allAxesAligned = gameState.symmetryAxes.every(isAxisAligned);
    const allHearthsStable = getActiveForges().every(
      (forge) => forge.status === "ready",
    );
    const synchronized = allAxesAligned && allHearthsStable;
    if (gameState.objectiveStage === 1 && synchronized) {
      gameState.objectiveStage = 2;
      gameState.levelMechanics.finalSyncRemaining = 5;
      gameState.interaction.message =
        "Final sync started. Hold all three hearths in range for five seconds!";
      gameState.timers.interactionMessage = 2.2;
    } else if (gameState.objectiveStage === 2) {
      if (!synchronized) {
        gameState.objectiveStage = 1;
        gameState.levelMechanics.finalSyncRemaining = 0;
        gameState.interaction.message =
          "Final sync broken. Realign the rose and stabilize every hearth.";
        gameState.timers.interactionMessage = 2.2;
      } else {
        gameState.levelMechanics.finalSyncRemaining = Math.max(
          0,
          gameState.levelMechanics.finalSyncRemaining - deltaTime,
        );
        if (gameState.levelMechanics.finalSyncRemaining <= 0.001) {
          gameState.levelMechanics.finalSyncRemaining = 0;
          gameState.objectiveStage = 3;
        }
      }
    }
  }

  const allObjectivesComplete =
    gameState.objectives.length > 0 &&
    gameState.objectives.every((objective) => objective.completed);
  const stagesComplete =
    (gameState.currentLevel !== 4 || gameState.objectiveStage === 2) &&
    (gameState.currentLevel !== 5 || gameState.objectiveStage === 3);
  if (allObjectivesComplete && stagesComplete) {
    gameState.status = "won";
    gameState.interaction.active = null;
    keys.clear();
    player.velocityX = 0;
    gameState.interaction.message =
      gameState.currentLevel === 5
        ? "Ultimate symmetry restored! Press R to replay Level 5."
        : "Forge mastered! Press Enter for the next level.";
    gameState.timers.interactionMessage = 0;
    recordLevelCompletion();
    playGameSound("complete");
  }
}

function getTutorialInstruction() {
  if (gameState.status === "won") {
    return {
      title: "Awakening complete",
      message: "Both linked hearths are at target. Press Enter to continue.",
      progress: 6,
    };
  }

  const stepIndex = AWAKENING_TUTORIAL_STEPS.findIndex(
    (step) => !gameState.tutorial[step.flag],
  );
  if (stepIndex !== -1) {
    return {
      ...AWAKENING_TUTORIAL_STEPS[stepIndex],
      progress: stepIndex,
    };
  }

  return {
    title: "Step 6 of 6 · Maintain heat",
    message:
      "Keep both linked hearths at their HUD targets. Pump and tend with E.",
    progress: 5,
  };
}

function updateTutorialPanel() {
  if (!gameState.tutorial.active) {
    tutorialPanel.hidden = true;
    tutorialFeedback.hidden = true;
    return;
  }

  const westAxis = getSymmetryAxis("axis-west-gate");
  if (westAxis && isAxisAligned(westAxis)) {
    gameState.tutorial.aligned = true;
  }
  const nextStep = AWAKENING_TUTORIAL_STEPS.find(
    (step) => !gameState.tutorial[step.flag],
  );
  if (nextStep?.flag === "pressureSeen") {
    if (gameState.tutorial.pressureStepStartedAt === null) {
      gameState.tutorial.pressureStepStartedAt = gameState.timers.elapsed;
    }
    const pressureReachedHearth = gameState.forges.some(
      (forge) => getHearthPressure(forge) > 0,
    );
    if (
      pressureReachedHearth &&
      gameState.timers.elapsed - gameState.tutorial.pressureStepStartedAt >= 1.5
    ) {
      gameState.tutorial.pressureSeen = true;
    }
  }

  const instruction = getTutorialInstruction();
  tutorialPanel.hidden = false;
  tutorialHeading.textContent = instruction.title;
  tutorialCopy.textContent = instruction.message;
  tutorialProgress.max = 6;
  tutorialProgress.value = instruction.progress;

  const feedback =
    gameState.status === "playing" ? gameState.interaction.message : "";
  tutorialFeedback.hidden = feedback.length === 0;
  tutorialFeedback.textContent = feedback;
}

function updateGameHud() {
  gameHud.dataset.gameState = gameState.status;
  hudLevel.value = String(gameState.currentLevel);
  hudScore.value = String(gameState.score);

  const remainingSeconds = Math.ceil(Math.max(0, gameState.timers.countdown));
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = String(remainingSeconds % 60).padStart(2, "0");
  hudTime.value = `${minutes}:${seconds}`;
  const warningLevel =
    remainingSeconds <= 10
      ? "critical"
      : remainingSeconds <= 30
        ? "warning"
        : "";
  hudTime.dataset.urgent = warningLevel ? "true" : "false";
  hudTimeWarning.hidden =
    !warningLevel || !["playing", "paused"].includes(gameState.status);
  hudTimeWarning.dataset.warningLevel = warningLevel;
  hudTimeWarning.textContent =
    warningLevel === "critical" ? "TIME CRITICAL · 10s LEFT" : "TIME LOW · 30s LEFT";
  hudTime.setAttribute(
    "aria-label",
    `${minutes} minutes ${Number(seconds)} seconds remaining`,
  );

  hudHealthValue.value = `${gameState.player.health}/${gameState.player.maxHealth}`;
  hudHealthMeter.max = gameState.player.maxHealth;
  hudHealthMeter.value = gameState.player.health;
  hudHealthMeter.dataset.healthState =
    gameState.player.health <= gameState.player.maxHealth * 0.25
      ? "critical"
      : "normal";

  for (const objective of gameState.objectives) {
    const indicator = hudObjectiveIndicators.get(objective.id);
    if (!indicator) {
      throw new Error(`HUD row for objective "${objective.id}" was not found.`);
    }
    indicator.row.dataset.objectiveState = objective.completed
      ? "complete"
      : "active";
    indicator.state.textContent = objective.completed ? "DONE" : "ACTIVE";
  }
  for (const [objectiveId, indicator] of hudObjectiveIndicators) {
    indicator.row.hidden = !gameState.objectives.some(
      (objective) => objective.id === objectiveId,
    );
  }
  levelStageObjective.hidden = gameState.currentLevel < 4;
  if (gameState.currentLevel === 4) {
    levelStageObjective.textContent =
      gameState.objectiveStage === 1
        ? "STAGE 1 · Align WEST and EAST gates"
        : "STAGE 2 · Keep all three hearths in range";
  } else if (gameState.currentLevel === 5) {
    levelStageObjective.textContent =
      gameState.objectiveStage === 1
        ? "FINAL SYNC · Align all axes and stabilize all hearths"
        : gameState.objectiveStage === 2
          ? `FINAL SYNC · Hold for ${gameState.levelMechanics.finalSyncRemaining.toFixed(1)}s`
          : "ULTIMATE SYMMETRY RESTORED";
  }

  const activeTiles = gameState.floorTiles
    .filter(
      (tile) => tile.state === "cracking" || tile.state === "collapsing",
    )
    .sort((first, second) => first.collapseAt - second.collapseAt);
  const nextTile = activeTiles[0];
  if (!nextTile) {
    hudFloorWarning.hidden = true;
    hudFloorWarning.textContent = "";
    hudFloorWarning.removeAttribute("aria-label");
    return;
  }

  const tileName = nextTile.id.startsWith("floor-")
    ? `FLOOR ${nextTile.id.slice(6)}`
    : nextTile.id.replace("platform-", "P").replace("-tile-", " T");
  const otherTiles = activeTiles.length - 1;
  const additionalWarning = otherTiles > 0 ? ` · +${otherTiles} more` : "";
  if (nextTile.state === "collapsing") {
    hudFloorWarning.textContent = `! ${tileName} COLLAPSING${additionalWarning}`;
    hudFloorWarning.setAttribute(
      "aria-label",
      `${tileName} is collapsing${otherTiles ? `, with ${otherTiles} other tiles active` : ""}.`,
    );
    hudFloorWarning.dataset.urgency = "critical";
  } else {
    const remaining = Math.max(
      0,
      nextTile.collapseAt - gameState.timers.elapsed,
    );
    hudFloorWarning.textContent =
      `! ${tileName} ${remaining.toFixed(1)}s${additionalWarning}`;
    hudFloorWarning.setAttribute(
      "aria-label",
      `${tileName} collapses in ${remaining.toFixed(1)} seconds${
        otherTiles ? `, with ${otherTiles} other tiles active` : ""
      }.`,
    );
    hudFloorWarning.dataset.urgency = remaining <= 0.5 ? "critical" : "warning";
  }
  hudFloorWarning.hidden = false;
}

function update(deltaTime, clockDeltaTime = deltaTime) {
  gameState.timers.animation += deltaTime;
  gameState.feedback.forgePulse = Math.max(
    0,
    gameState.feedback.forgePulse - deltaTime,
  );
  if (gameState.status !== "playing") return;

  const elapsedTime = Number.isFinite(clockDeltaTime)
    ? Math.max(0, clockDeltaTime)
    : deltaTime;
  gameState.timers.elapsed += elapsedTime;
  updateFloorTiles();
  gameState.timers.countdown = Math.max(
    0,
    gameState.timers.countdown - elapsedTime,
  );
  gameState.timers.interactionMessage = Math.max(
    0,
    gameState.timers.interactionMessage - elapsedTime,
  );
  if (gameState.timers.interactionMessage === 0) {
    gameState.interaction.message = "";
  }
  updateLevelMechanics(deltaTime);
  updateSymmetryAxes(deltaTime);
  updateBellows(deltaTime);
  updatePressureNetwork(deltaTime);
  updateForgeTemperatures(deltaTime);
  if (gameState.status !== "playing") return;
  updateObjectives(elapsedTime);
  if (gameState.status !== "playing") return;
  if (gameState.timers.countdown === 0) {
    gameState.status = "failed";
    gameState.failureReason = "timeout";
    gameState.interaction.active = null;
    keys.clear();
    player.velocityX = 0;
    gameState.interaction.message = "Time ran out. Press R to retry this level.";
    playGameSound("failure");
    return;
  }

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

  const solidColliders = getSolidColliders();
  const previousX = player.x;
  player.x += player.velocityX * deltaTime;
  for (const collider of solidColliders) {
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
    let landingCollider = null;

    for (const collider of solidColliders) {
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
        landingCollider = collider;
      }
    }

    if (landingY !== Infinity) {
      player.y = landingY - PLAYER_HEIGHT;
      player.velocityY = 0;
      player.grounded = true;
      verticalCollision = true;
      if (landingCollider.floorTile) {
        startFloorTileCountdown(landingCollider.floorTile);
      }
    } else {
      player.y = nextY;
    }
  } else {
    let ceilingY = -Infinity;
    for (const collider of solidColliders) {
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
    resolveOverlappingSolid(solidColliders);
  }

  player.x = Math.max(0, Math.min(GAME_WIDTH - PLAYER_WIDTH, player.x));
  if (player.y > GAME_HEIGHT) {
    player.health = 0;
    gameState.status = "failed";
    gameState.failureReason = "fall";
    gameState.interaction.active = null;
    gameState.interaction.message = "You fell through the forge floor. Press R to retry.";
    keys.clear();
    playGameSound("failure");
    return;
  }
  gameState.interaction.active =
    INTERACTABLES.find(
      (item) =>
        (item.unlockLevel ?? 1) <= gameState.currentLevel &&
        intersectsAABB(playerBounds(), item.bounds),
    ) ??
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

function getSolidColliders() {
  if (
    player.dropThroughPlatformY !== null &&
    player.y >= player.dropThroughPlatformY + 33
  ) {
    player.dropThroughPlatformY = null;
  }

  const floorColliders = gameState.floorTiles
    .filter(
      (tile) =>
        tile.state !== "collapsing" &&
        tile.state !== "collapsed" &&
        tile.y !== player.dropThroughPlatformY,
    )
    .map((tile) => ({
      ...tile,
      height: tile.y === GROUND_Y ? GAME_HEIGHT - GROUND_Y : 33,
      floorTile: tile,
    }));
  return [
    ...floorColliders,
    ...STATIC_SOLID_COLLIDERS.filter(
      (collider) => (collider.unlockLevel ?? 1) <= gameState.currentLevel,
    ),
  ];
}

function startFloorTileCountdown(tile) {
  if (tile.condition !== "unstable" || tile.state !== "intact") return;
  tile.state = "cracking";
  tile.triggeredAt = gameState.timers.elapsed;
  tile.collapseAt = tile.triggeredAt + FLOOR_TILE_COLLAPSE_DELAY;
  playGameSound("crack");
}

function updateFloorTiles() {
  for (const tile of gameState.floorTiles) {
    if (tile.state === "cracking") {
      const progress = Math.max(
        0,
        Math.min(
          1,
          (gameState.timers.elapsed - tile.triggeredAt) /
            FLOOR_TILE_COLLAPSE_DELAY,
        ),
      );
      tile.integrity = 100 * (1 - progress);
      if (gameState.timers.elapsed >= tile.collapseAt) {
        tile.state = "collapsing";
        tile.collapseStartedAt = tile.collapseAt;
        playGameSound("collapse");
      }
    }

    if (
      tile.state === "collapsing" &&
      gameState.timers.elapsed >=
        tile.collapseStartedAt + FLOOR_TILE_COLLAPSE_DURATION
    ) {
      tile.state = "collapsed";
      tile.integrity = 0;
    }
  }
}

function resolveOverlappingSolid(solidColliders) {
  for (const collider of solidColliders) {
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
  synchronizeNavigation();
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground();
  drawRoseWindow();
  drawSidePatterns();
  for (const platform of gameState.platforms) {
    drawPlatform(platform.x, platform.y, platform.width);
  }
  drawPlatform(0, GROUND_Y, GAME_WIDTH);
  drawFloorTileOverlays();
  drawForge();
  drawSecondaryHearth();
  drawTertiaryHearth();
  for (const bellows of gameState.bellows) {
    if ((bellows.unlockLevel ?? 1) > gameState.currentLevel) continue;
    drawBellows(bellows);
  }
  drawPlayer();
  drawControls();
  drawStatusOverlay();
  updateGameHud();
  updateTutorialPanel();
  updateTemperatureIndicators();
  updatePressureIndicators();
  updateSymmetryIndicators();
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

  drawSymmetryAxes();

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

function drawSymmetryAxes() {
  for (const axis of gameState.symmetryAxes) {
    const aligned = isAxisAligned(axis);
    const selected = gameState.selectedSymmetryAxisId === axis.id;
    const color = aligned ? "#88e8c5" : "#ff9277";
    context.save();
    context.translate(axis.x, axis.y);
    context.rotate(axis.angle);
    context.strokeStyle = color;
    context.lineWidth = selected ? 3 : 2;
    context.lineCap = "round";
    context.shadowColor = color;
    context.shadowBlur = selected ? 10 : 4;
    context.setLineDash(selected ? [] : [7, 6]);
    context.beginPath();
    context.moveTo(-axis.length, 0);
    context.lineTo(axis.length, 0);
    context.stroke();
    context.setLineDash([]);

    context.fillStyle = color;
    context.beginPath();
    context.arc(0, 0, selected ? 5 : 3, 0, Math.PI * 2);
    context.fill();
    context.font = "700 14px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(aligned ? "•" : "!", axis.length + 12, -9);
    context.restore();
  }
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

function drawGear(centerX, centerY, radius, color, rotation = 0) {
  context.fillStyle = color;
  context.strokeStyle = "#1b1929";
  context.lineWidth = 5;
  context.beginPath();
  for (let i = 0; i < 24; i += 1) {
    const angle = (i * Math.PI * 2) / 24 + rotation;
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

function getForgeHeatRatio(hearth) {
  if (
    !Number.isFinite(hearth.temperature) ||
    !Number.isFinite(hearth.minTemperature) ||
    !Number.isFinite(hearth.maxTemperature) ||
    hearth.maxTemperature <= hearth.minTemperature
  ) {
    return 0;
  }
  return Math.max(
    0,
    Math.min(
      1,
      (hearth.temperature - hearth.minTemperature) /
        (hearth.maxTemperature - hearth.minTemperature),
    ),
  );
}

function drawForge() {
  const hearth = gameState.forges[0];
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

  const heatRatio = getForgeHeatRatio(hearth);
  const glowStrength = 0.2 + heatRatio * 0.75;
  const fireGlow = context.createRadialGradient(640, 608, 4, 640, 608, 52);
  fireGlow.addColorStop(0, `rgba(255, 227, 128, ${glowStrength})`);
  fireGlow.addColorStop(0.4, `rgba(255, 119, 53, ${glowStrength * 0.82})`);
  fireGlow.addColorStop(1, "rgba(239, 71, 46, 0)");
  context.fillStyle = fireGlow;
  context.fillRect(585, 550, 110, 100);

  if (gameState.feedback.forgePulse > 0) {
    context.fillStyle = `rgba(255, 174, 76, ${gameState.feedback.forgePulse * 0.24})`;
    context.beginPath();
    context.ellipse(640, 608, 72, 56, 0, 0, Math.PI * 2);
    context.fill();
  }

  const flameSway = Math.sin(gameState.timers.animation * 5) * 5;
  const flameHeight = 24 + heatRatio * 42;
  context.fillStyle = hearth.status === "overheating" ? "#ff573f" : "#ffb342";
  context.beginPath();
  context.moveTo(611, 637);
  context.quadraticCurveTo(
    600 + flameSway,
    637 - flameHeight * 0.4,
    622,
    637 - flameHeight * 0.65,
  );
  context.quadraticCurveTo(620, 637 - flameHeight * 0.3, 640, 637 - flameHeight);
  context.quadraticCurveTo(
    663 - flameSway,
    637 - flameHeight * 0.48,
    658,
    637,
  );
  context.closePath();
  context.fill();
  context.fillStyle = "#fff0a6";
  context.beginPath();
  context.moveTo(629, 637);
  context.quadraticCurveTo(626, 637 - flameHeight * 0.45, 642, 637 - flameHeight * 0.72);
  context.quadraticCurveTo(655, 637 - flameHeight * 0.25, 649, 637);
  context.closePath();
  context.fill();
  drawHearthWarning(hearth, { x: 594, y: 522, width: 92, height: 128 });
}

function drawSecondaryHearth() {
  const hearth = gameState.forges[1];
  const heatRatio = getForgeHeatRatio(hearth);
  const glowStrength = 0.15 + heatRatio * 0.75;

  context.fillStyle = "#69464a";
  context.fillRect(885, 462, 90, 58);
  context.fillStyle = "#b87950";
  context.fillRect(876, 452, 108, 13);
  context.fillStyle = "#f0c276";
  context.fillRect(876, 452, 108, 3);

  context.fillStyle = "#2a202f";
  context.beginPath();
  context.roundRect(906, 477, 48, 43, [22, 22, 0, 0]);
  context.fill();

  const glow = context.createRadialGradient(930, 508, 2, 930, 508, 35);
  glow.addColorStop(0, `rgba(255, 224, 132, ${glowStrength})`);
  glow.addColorStop(0.55, `rgba(255, 110, 48, ${glowStrength * 0.8})`);
  glow.addColorStop(1, "rgba(255, 70, 45, 0)");
  context.fillStyle = glow;
  context.fillRect(895, 480, 70, 40);

  const flameHeight = 10 + heatRatio * 23;
  const sway = Math.sin(gameState.timers.animation * 6 + 1) * 3;
  context.fillStyle = hearth.status === "overheating" ? "#ff573f" : "#ffb342";
  context.beginPath();
  context.moveTo(915, 519);
  context.quadraticCurveTo(910 + sway, 508, 921, 519 - flameHeight * 0.55);
  context.quadraticCurveTo(930, 519 - flameHeight, 940, 519 - flameHeight * 0.48);
  context.quadraticCurveTo(950 - sway, 507, 945, 519);
  context.closePath();
  context.fill();
  context.fillStyle = "#fff0a6";
  context.beginPath();
  context.moveTo(926, 519);
  context.quadraticCurveTo(925, 511, 932, 519 - flameHeight * 0.58);
  context.quadraticCurveTo(940, 512, 936, 519);
  context.closePath();
  context.fill();

  drawHearthWarning(hearth, { x: 906, y: 477, width: 48, height: 43 });
}

function drawTertiaryHearth() {
  if (gameState.currentLevel < 3) return;
  const hearth = gameState.forges.find((forge) => forge.id === "hearth-glass");
  if (!hearth) throw new Error("The glass hearth is not configured.");

  const heatRatio = getForgeHeatRatio(hearth);
  const glowStrength = 0.18 + heatRatio * 0.72;
  context.fillStyle = "#44515a";
  context.fillRect(235, 478, 90, 52);
  context.fillStyle = "#91aaa2";
  context.fillRect(228, 468, 104, 13);
  context.fillStyle = "#d4e4b7";
  context.fillRect(228, 468, 104, 3);
  context.fillStyle = "#202c38";
  context.beginPath();
  context.roundRect(257, 490, 46, 40, [22, 22, 0, 0]);
  context.fill();

  const glow = context.createRadialGradient(280, 515, 2, 280, 515, 38);
  glow.addColorStop(0, `rgba(218, 255, 190, ${glowStrength})`);
  glow.addColorStop(0.55, `rgba(83, 213, 192, ${glowStrength * 0.8})`);
  glow.addColorStop(1, "rgba(60, 170, 190, 0)");
  context.fillStyle = glow;
  context.fillRect(244, 485, 72, 45);

  const flameHeight = 12 + heatRatio * 24;
  const sway = Math.sin(gameState.timers.animation * 6 + 2) * 3;
  context.fillStyle = hearth.status === "overheating" ? "#ff573f" : "#71e5ce";
  context.beginPath();
  context.moveTo(266, 529);
  context.quadraticCurveTo(261 + sway, 515, 272, 529 - flameHeight * 0.55);
  context.quadraticCurveTo(280, 529 - flameHeight, 289, 529 - flameHeight * 0.48);
  context.quadraticCurveTo(299 - sway, 516, 294, 529);
  context.closePath();
  context.fill();
  context.fillStyle = "#f3ffd1";
  context.beginPath();
  context.moveTo(276, 529);
  context.quadraticCurveTo(275, 519, 281, 529 - flameHeight * 0.58);
  context.quadraticCurveTo(290, 520, 286, 529);
  context.closePath();
  context.fill();
  drawHearthWarning(hearth, { x: 257, y: 490, width: 46, height: 40 });
}

function drawHearthWarning(hearth, bounds) {
  if (hearth.status === "ready") return;

  const pulse = 0.35 + (Math.sin(gameState.timers.animation * 7) + 1) * 0.2;
  context.save();
  context.lineWidth = hearth.status === "overheating" ? 4 : 2;
  context.strokeStyle =
    hearth.status === "overheating"
      ? `rgba(255, 65, 55, ${pulse})`
      : `rgba(112, 190, 255, ${pulse * 0.75})`;
  context.strokeRect(
    bounds.x - 3,
    bounds.y - 3,
    bounds.width + 6,
    bounds.height + 6,
  );
  context.restore();
}

function drawBellows(bellows) {
  const { x, y, direction, compression, isActive } = bellows;
  const pressure = getBellowsPressureNode(bellows)?.pressure ?? 0;
  const leftEdge = 45 + compression * 11;
  const rightEdge = 123 - compression * 11;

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

  context.fillStyle = isActive ? "#bd704d" : "#9c5945";
  context.strokeStyle = isActive ? "#f1c276" : "#322638";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(leftEdge, -19);
  context.lineTo(rightEdge - 22, -32);
  context.lineTo(rightEdge, -18);
  context.lineTo(rightEdge, 16);
  context.lineTo(rightEdge - 22, 30);
  context.lineTo(leftEdge, 17);
  context.closePath();
  context.fill();
  context.stroke();

  context.strokeStyle = "#e0a461";
  context.lineWidth = 4;
  for (let rib = 0; rib < 4; rib += 1) {
    const ribX = leftEdge + 12 + (rib * (rightEdge - leftEdge - 24)) / 3;
    context.beginPath();
    context.moveTo(ribX, -21);
    context.lineTo(ribX, 19);
    context.stroke();
  }

  context.fillStyle = "#47313a";
  context.fillRect(rightEdge - 3, -5, 30, 10);
  context.fillStyle = "#f08c50";
  context.beginPath();
  context.moveTo(rightEdge + 26, -5);
  context.quadraticCurveTo(rightEdge + 45, 0, rightEdge + 26, 5);
  context.fill();
  context.restore();

  drawGear(
    x + direction * 18,
    y,
    34,
    "#a06c45",
    isActive ? bellows.animationElapsed * 12 * direction : 0,
  );

  context.save();
  context.strokeStyle = "#d9a25e";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x + direction * 18, y);
  context.lineTo(x + direction * 80, y - 2);
  context.stroke();
  context.restore();

  context.fillStyle = "#211a2a";
  context.fillRect(x - 4, y + 51, 52, 8);
  context.fillStyle = pressure > 65 ? "#f3c66f" : "#75d9bd";
  context.fillRect(x - 2, y + 53, 48 * (pressure / 100), 4);

  context.fillStyle = isActive ? "#ffe4bd" : "#c5c8dd";
  context.font = "600 11px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(bellows.id, x, y + 72);
  context.textAlign = "start";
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

function drawFloorTileOverlays() {
  for (const tile of gameState.floorTiles) {
    if (tile.state === "collapsing" || tile.state === "collapsed") {
      drawFloorTileGap(tile);
      if (tile.state === "collapsing") {
        drawCollapsingFloorTile(tile);
      }
    } else if (tile.condition === "unstable") {
      drawFloorTileCracks(tile);
    }
  }
}

function drawFloorTileGap(tile) {
  const wall = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  wall.addColorStop(0, "#17192c");
  wall.addColorStop(0.65, "#25263a");
  wall.addColorStop(1, "#382d35");
  context.fillStyle = wall;
  context.fillRect(
    tile.x,
    tile.y,
    tile.width,
    tile.y === GROUND_Y ? GAME_HEIGHT - tile.y : 33,
  );
}

function drawCollapsingFloorTile(tile) {
  const progress = Math.max(
    0,
    Math.min(
      1,
      (gameState.timers.elapsed - tile.collapseStartedAt) /
        FLOOR_TILE_COLLAPSE_DURATION,
    ),
  );
  const isFloor = tile.y === GROUND_Y;
  context.save();
  context.globalAlpha = 1 - progress;
  context.translate(0, progress * 24);
  context.fillStyle = isFloor ? "#4b3b43" : "#342c3b";
  context.fillRect(
    tile.x,
    tile.y + 5,
    tile.width,
    isFloor ? GAME_HEIGHT - tile.y - 5 : 28,
  );
  context.fillStyle = isFloor ? "#80604e" : "#76513e";
  context.fillRect(tile.x, tile.y + 5, tile.width, 8);
  context.fillStyle = "#d7a364";
  context.fillRect(tile.x, tile.y, tile.width, 5);
  context.fillStyle = "#f1ca7e";
  context.fillRect(tile.x, tile.y, tile.width, 2);
  context.restore();
}

function drawFloorTileCracks(tile) {
  const progress =
    tile.state === "cracking"
      ? Math.max(
          0,
          Math.min(
            1,
            (gameState.timers.elapsed - tile.triggeredAt) /
              FLOOR_TILE_COLLAPSE_DELAY,
          ),
        )
      : 0;
  const rattle =
    progress > 0.65
      ? Math.sin(gameState.timers.animation * 45) * (progress - 0.65) * 5
      : 0;

  context.save();
  context.globalAlpha = tile.state === "cracking" ? 0.55 + progress * 0.45 : 0.28;
  context.strokeStyle = progress > 0.72 ? "#ff685b" : "#f4c578";
  context.lineWidth = 2;
  context.lineCap = "round";
  context.translate(rattle, 0);
  const centerX = tile.x + tile.width / 2;
  context.beginPath();
  context.moveTo(centerX - 8, tile.y + 1);
  context.lineTo(centerX - 2, tile.y + 7);
  context.lineTo(centerX - 8, tile.y + 13);
  context.lineTo(centerX + 2, tile.y + 19);
  context.lineTo(centerX - 1, tile.y + 26);
  context.moveTo(centerX - 5, tile.y + 11);
  context.lineTo(centerX + 6, tile.y + 10);
  context.lineTo(centerX + 10, tile.y + 15);
  context.stroke();
  context.restore();
}

function drawPlayer() {
  const running = player.grounded && Math.abs(player.velocityX) > 25;
  const jumping = !player.grounded && player.velocityY < 0;
  const falling = !player.grounded && player.velocityY >= 0;
  const stride = running ? Math.sin(gameState.timers.animation * 14) : 0;
  const swing = stride * 0.55;
  const legTuck = jumping ? 5 : falling ? -1 : 0;
  const handY = jumping ? -38 : falling ? -20 : -8;
  const armSpread = falling ? 8 : 0;
  const bob = player.grounded && !running
    ? Math.sin(gameState.timers.animation * 3) * 1.2
    : 0;

  context.save();
  context.translate(
    player.x + PLAYER_WIDTH / 2,
    player.y + PLAYER_HEIGHT + bob,
  );
  context.scale(player.facing, 1);
  context.lineCap = "round";

  context.strokeStyle = "#594b70";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(-7, -18);
  context.lineTo(-8 + stride * 8, -8 - legTuck);
  context.lineTo(-9 + stride * 14, -2 - legTuck);
  context.moveTo(7, -18);
  context.lineTo(8 - stride * 8, -8 - legTuck);
  context.lineTo(9 - stride * 14, -2 - legTuck);
  context.stroke();
  context.strokeStyle = "#ffca86";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-9 + stride * 14, -2 - legTuck);
  context.lineTo(-14 + stride * 14, -1 - legTuck);
  context.moveTo(9 - stride * 14, -2 - legTuck);
  context.lineTo(14 - stride * 14, -1 - legTuck);
  context.stroke();

  context.strokeStyle = "#ffca86";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-8, -27);
  context.lineTo(-12 + swing * 9 - armSpread, handY);
  context.moveTo(8, -27);
  context.lineTo(12 - swing * 9 + armSpread, handY);
  context.stroke();

  context.fillStyle = "#ffca86";
  context.beginPath();
  context.ellipse(-12 + swing * 9 - armSpread, handY, 5, 3, 0, 0, Math.PI * 2);
  context.ellipse(12 - swing * 9 + armSpread, handY, 5, 3, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#a58bff";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(-7, -18);
  context.lineTo(-8 - stride * 12, -3);
  context.moveTo(7, -18);
  context.lineTo(8 + stride * 12, -3);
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
  if (gameState.tutorial.active) return;

  context.fillStyle = "#c5c8dd";
  context.font = "600 16px system-ui, sans-serif";
  context.fillText("MOVE  A / D  or  \u2190 / \u2192", 28, 38);
  context.fillText("JUMP  W / \u2191 / SPACE", 28, 62);
  context.fillText("DROP  S / \u2193  ·  PAUSE  P / ESC", 28, 86);

  if (gameState.interaction.active) {
    context.fillStyle = "#f4c578";
    context.fillText(
      `E  INTERACT: ${gameState.interaction.active.label.toUpperCase()}`,
      28,
      110,
    );
  }
  if (gameState.interaction.message) {
    context.fillStyle = "#ffe4bd";
    context.fillText(
      gameState.interaction.message,
      28,
      gameState.interaction.active ? 134 : 110,
    );
  }
}

function drawStatusOverlay() {
  if (gameState.status === "won" && gameState.currentLevel === 5) {
    drawUltimateVictorySigil();
  }
}

function drawUltimateVictorySigil() {
  const pulse = 0.58 + (Math.sin(gameState.timers.animation * 3) + 1) * 0.16;
  context.save();
  context.translate(GAME_WIDTH / 2, 250);
  context.globalAlpha = pulse;
  context.strokeStyle = "#f4c578";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(0, 0, 150 + pulse * 18, 0, Math.PI * 2);
  for (let ray = 0; ray < 12; ray += 1) {
    const angle = (ray * Math.PI) / 6;
    context.moveTo(Math.cos(angle) * 105, Math.sin(angle) * 105);
    context.lineTo(Math.cos(angle) * 215, Math.sin(angle) * 215);
  }
  context.stroke();
  context.fillStyle = "#fff0a6";
  context.beginPath();
  context.arc(0, 0, 12 + pulse * 6, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function gameLoop(timestamp) {
  const elapsed = previousFrameTime === 0
    ? 0
    : Math.max(0, (timestamp - previousFrameTime) / 1000);
  const deltaTime = Math.min(elapsed, MAX_DELTA_TIME);
  previousFrameTime = timestamp;

  update(deltaTime, elapsed);
  render();
  requestAnimationFrame(gameLoop);
}

initialize();
requestAnimationFrame(gameLoop);
