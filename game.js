const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

// Ground configuration
const ground = {
  x: 0,
  y: 520,
  width: GAME_WIDTH,
  height: 80,
};

// Colorful music-themed platforms
const platforms = [
  { x: 90, y: 420, width: 150, height: 18, color: "#ec4899", glow: "#f472b6" },
  { x: 320, y: 340, width: 170, height: 18, color: "#8b5cf6", glow: "#a78bfa" },
  { x: 560, y: 270, width: 150, height: 18, color: "#06b6d4", glow: "#22d3ee" },
  { x: 160, y: 220, width: 140, height: 18, color: "#f59e0b", glow: "#fbbf24" },
  { x: 430, y: 170, width: 130, height: 18, color: "#10b981", glow: "#34d399" },
];

// Simple static obstacles (speaker stacks & synth blocks)
const obstacles = [
  { x: 240, y: ground.y - 54, width: 46, height: 54, type: "speaker", color: "#334155", accent: "#f43f5e" },
  { x: 500, y: ground.y - 70, width: 52, height: 70, type: "speaker", color: "#1e293b", accent: "#38bdf8" },
  { x: 690, y: ground.y - 44, width: 44, height: 44, type: "amp", color: "#312e81", accent: "#facc15" },
  { x: 385, y: 340 - 32, width: 32, height: 32, type: "amp", color: "#4c1d95", accent: "#f472b6" },
];

// Decorative background equalizer bars
const eqBars = [
  { x: 30, h: 70, color: "#f43f5e" },
  { x: 65, h: 110, color: "#f97316" },
  { x: 100, h: 85, color: "#facc15" },
  { x: 135, h: 130, color: "#22c55e" },
  { x: 170, h: 95, color: "#06b6d4" },
  { x: 205, h: 60, color: "#3b82f6" },
  { x: 580, h: 75, color: "#a855f7" },
  { x: 615, h: 125, color: "#ec4899" },
  { x: 650, h: 90, color: "#f43f5e" },
  { x: 685, h: 140, color: "#f59e0b" },
  { x: 720, h: 100, color: "#10b981" },
  { x: 755, h: 65, color: "#06b6d4" },
];

// Decorative music notes
const bgNotes = [
  { x: 80, y: 110, symbol: "♪", size: 34, color: "rgba(244, 114, 182, 0.45)" },
  { x: 260, y: 80, symbol: "♫", size: 42, color: "rgba(56, 189, 248, 0.4)" },
  { x: 470, y: 95, symbol: "♩", size: 32, color: "rgba(250, 204, 21, 0.4)" },
  { x: 670, y: 120, symbol: "♬", size: 40, color: "rgba(167, 139, 250, 0.45)" },
  { x: 740, y: 210, symbol: "♪", size: 28, color: "rgba(52, 211, 153, 0.4)" },
  { x: 45, y: 290, symbol: "♫", size: 30, color: "rgba(251, 146, 60, 0.4)" },
];

let lastTime = 0;

function update(deltaTime) {
  // Game state updates will go here
}

function drawBackground() {
  // Vibrant music-themed gradient sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, ground.y);
  skyGrad.addColorStop(0, "#1e1b4b");
  skyGrad.addColorStop(0.55, "#4c1d95");
  skyGrad.addColorStop(1, "#be185d");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, GAME_WIDTH, ground.y);

  // Subtle musical staff lines across the upper background
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const y = 70 + i * 14;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }

  // Equalizer bars along the horizon
  for (const bar of eqBars) {
    ctx.fillStyle = bar.color;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(bar.x, ground.y - bar.h, 24, bar.h);
  }
  ctx.globalAlpha = 1;

  // Floating musical notes
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const note of bgNotes) {
    ctx.fillStyle = note.color;
    ctx.font = `${note.size}px system-ui, sans-serif`;
    ctx.fillText(note.symbol, note.x, note.y);
  }
}

function drawGround() {
  // Main stage floor
  const groundGrad = ctx.createLinearGradient(0, ground.y, 0, GAME_HEIGHT);
  groundGrad.addColorStop(0, "#1e293b");
  groundGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = groundGrad;
  ctx.fillRect(ground.x, ground.y, ground.width, ground.height);

  // Neon top trim
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(0, ground.y, GAME_WIDTH, 4);

  // Piano-key inspired pattern along the ground
  const keyWidth = 40;
  for (let x = 0; x < GAME_WIDTH; x += keyWidth) {
    ctx.fillStyle = (x / keyWidth) % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.18)";
    ctx.fillRect(x, ground.y + 4, keyWidth, ground.height - 4);
  }
}

function drawPlatforms() {
  for (const p of platforms) {
    // Platform body
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.width, p.height, 6);
    ctx.fill();

    // Top highlight strip
    ctx.fillStyle = p.glow;
    ctx.fillRect(p.x + 6, p.y + 2, p.width - 12, 4);
  }
}

function drawObstacles() {
  for (const obs of obstacles) {
    // Outer cabinet
    ctx.fillStyle = obs.color;
    ctx.beginPath();
    ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 4);
    ctx.fill();

    ctx.strokeStyle = obs.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height - 2);

    if (obs.type === "speaker") {
      // Speaker cones
      const cx = obs.x + obs.width / 2;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(cx, obs.y + obs.height * 0.35, obs.width * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, obs.y + obs.height * 0.72, obs.width * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = obs.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, obs.y + obs.height * 0.72, obs.width * 0.14, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Amp / synth block detail
      ctx.fillStyle = obs.accent;
      ctx.fillRect(obs.x + 6, obs.y + 8, obs.width - 12, 6);
    }
  }
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawGround();
  drawObstacles();
}

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  update(deltaTime);
  draw();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
