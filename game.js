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

// Level 5: advanced platforms (static + moving) and 3 target platforms
const platforms = [
  { x: 95, y: 430, width: 100, height: 18, color: "#ec4899", glow: "#f472b6", isTarget: false, reached: false, moving: true, axis: "x", min: 70, max: 210, speed: 85, dir: 1, dx: 0 },
  { x: 300, y: 360, width: 95, height: 18, color: "#f59e0b", glow: "#fbbf24", isTarget: false, reached: false, moving: true, axis: "y", min: 280, max: 390, speed: 75, dir: 1, dx: 0 },
  { x: 480, y: 295, width: 100, height: 18, color: "#06b6d4", glow: "#22d3ee", isTarget: false, reached: false, moving: true, axis: "x", min: 450, max: 585, speed: 95, dir: -1, dx: 0 },
  { x: 655, y: 185, width: 110, height: 18, color: "#3b82f6", glow: "#60a5fa", isTarget: true, reached: false, moving: false, dx: 0 },
  { x: 345, y: 165, width: 110, height: 18, color: "#10b981", glow: "#34d399", isTarget: true, reached: false, moving: false, dx: 0 },
  { x: 35, y: 185, width: 110, height: 18, color: "#8b5cf6", glow: "#a78bfa", isTarget: true, reached: false, moving: false, dx: 0 },
  { x: 185, y: 255, width: 95, height: 18, color: "#f43f5e", glow: "#fb7185", isTarget: false, reached: false, moving: false, dx: 0 },
];

// Additional static obstacles (speaker stacks & synth blocks)
const obstacles = [
  { x: 170, y: ground.y - 58, width: 42, height: 58, type: "speaker", color: "#334155", accent: "#f43f5e" },
  { x: 300, y: ground.y - 78, width: 48, height: 78, type: "speaker", color: "#1e293b", accent: "#38bdf8" },
  { x: 455, y: ground.y - 64, width: 44, height: 64, type: "speaker", color: "#312e81", accent: "#facc15" },
  { x: 615, y: ground.y - 52, width: 44, height: 52, type: "amp", color: "#4c1d95", accent: "#f472b6" },
  { x: 730, y: ground.y - 72, width: 46, height: 72, type: "speaker", color: "#1e293b", accent: "#34d399" },
  { x: 358, y: 350 - 32, width: 32, height: 32, type: "amp", color: "#312e81", accent: "#facc15" },
  { x: 565, y: 275 - 30, width: 30, height: 30, type: "amp", color: "#1e293b", accent: "#38bdf8" },
  { x: 288, y: 230 - 30, width: 30, height: 30, type: "amp", color: "#4c1d95", accent: "#f472b6" },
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

// Main bouncing character sprite (SVG data URI)
const playerSprite = new Image();
playerSprite.src =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <!-- Headphones band -->
    <path d="M12 30 C12 14, 52 14, 52 30" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
    <!-- Body -->
    <circle cx="32" cy="34" r="18" fill="#f43f5e" stroke="#fff" stroke-width="2.5"/>
    <!-- Headphone ear cups -->
    <rect x="8" y="26" width="8" height="16" rx="4" fill="#0ea5e9" stroke="#fff" stroke-width="1.5"/>
    <rect x="48" y="26" width="8" height="16" rx="4" fill="#0ea5e9" stroke="#fff" stroke-width="1.5"/>
    <!-- Eyes -->
    <circle cx="26" cy="32" r="3.2" fill="#0f172a"/>
    <circle cx="38" cy="32" r="3.2" fill="#0f172a"/>
    <circle cx="27" cy="31" r="1.1" fill="#ffffff"/>
    <circle cx="39" cy="31" r="1.1" fill="#ffffff"/>
    <!-- Smile -->
    <path d="M26 40 Q32 45 38 40" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
  </svg>
`);

// Main bouncing character properties
const player = {
  x: 100,
  y: ground.y - 48,
  width: 48,
  height: 48,
  vx: 0,
  vy: 0,
  speed: 260,
  jumpForce: -560,
  gravity: 1200,
  bounceFactor: 0.75,
  isGrounded: false,
};

// Level, timer & score state
const LEVEL_TIME = 60; // seconds
let timeRemaining = LEVEL_TIME;
let score = 0;
let levelCompleted = false;
let gameOver = false;
// Moving hazards with different movement patterns
const movingHazards = [
  {
    x: 225,
    y: ground.y - 36,
    width: 32,
    height: 32,
    pattern: "horizontal",
    minX: 215,
    maxX: 295,
    speed: 115,
    dir: 1,
    color: "#ef4444",
  },
  {
    x: 470,
    y: 230,
    width: 30,
    height: 30,
    pattern: "vertical",
    minY: 165,
    maxY: 345,
    speed: 135,
    dir: 1,
    color: "#f97316",
  },
  {
    x: 165,
    y: 160,
    width: 28,
    height: 28,
    pattern: "horizontal",
    minX: 160,
    maxX: 245,
    speed: 120,
    dir: 1,
    color: "#ec4899",
  },
  {
    x: 590,
    y: 150,
    width: 28,
    height: 28,
    pattern: "vertical",
    minY: 110,
    maxY: 225,
    speed: 145,
    dir: -1,
    color: "#a855f7",
  },
];
// Bass pulse timing, speeds, and rhythm patterns
const PULSE_WINDOW = 0.16; // tight window requiring accurate timing
const pulsePatterns = [
  { name: "Steady Beat", intervals: [0.9, 0.9, 0.9, 0.9], color: "#38bdf8" },
  { name: "Double-Time", intervals: [0.55, 0.55, 0.85, 0.55], color: "#f472b6" },
  { name: "Syncopated", intervals: [0.65, 0.45, 0.95, 0.65], color: "#facc15" },
  { name: "Rapid Syncopation", intervals: [0.45, 0.45, 0.75, 0.4, 0.85], color: "#a855f7" },
];
let rhythmStreak = 0;
let patternIndex = 0;
let beatIndex = 0;
let currentPulseInterval = pulsePatterns[0].intervals[0];
let pulseTimer = 0;
let pulseWindowTimer = 0;
let pulseFeedback = { text: "", color: "#38bdf8", timer: 0 };
const pulseWaves = [];

function triggerBassPulse() {
  const activePattern = pulsePatterns[patternIndex];

  // Open the active pulse timing window
  pulseWindowTimer = PULSE_WINDOW;

  // Spawn expanding bass pulse wave at the character's feet
  pulseWaves.push({
    x: player.x + player.width / 2,
    y: ground.y,
    radius: 12,
    maxRadius: 220,
    speed: currentPulseInterval < 0.65 ? 400 : 320,
    alpha: 0.9,
    color: activePattern.color,
  });

  // Advance to next beat in the pattern, or switch rhythm pattern
  beatIndex++;
  if (beatIndex >= activePattern.intervals.length) {
    beatIndex = 0;
    patternIndex = (patternIndex + 1) % pulsePatterns.length;
  }
  currentPulseInterval = pulsePatterns[patternIndex].intervals[beatIndex];
}

function handlePulseActivate() {
  if (levelCompleted || gameOver) return;

  if (pulseWindowTimer > 0) {
    // Correct pulse: activate character jump & build rhythm streak
    player.vy = player.jumpForce;
    player.isGrounded = false;
    pulseWindowTimer = 0; // consume this pulse window
    rhythmStreak++;
    const bonus = 100 + Math.min(rhythmStreak - 1, 5) * 25;
    score += bonus;
    pulseFeedback = { text: `PERFECT! +${bonus} (${rhythmStreak}x)`, color: "#34d399", timer: 0.55 };
  } else {
    // Missed timing resets rhythm streak
    rhythmStreak = 0;
    pulseFeedback = { text: "MISS", color: "#f43f5e", timer: 0.4 };
  }
}

function resetLevel() {
  player.x = 100;
  player.y = ground.y - player.height;
  player.vx = 0;
  player.vy = 0;
  player.isGrounded = false;
  for (const p of platforms) {
    p.landed = false;
    if (p.isTarget) p.reached = false;
  }
  levelCompleted = false;
  gameOver = false;
  timeRemaining = LEVEL_TIME;
  score = 0;
  pulseTimer = 0;
  patternIndex = 0;
  beatIndex = 0;
  rhythmStreak = 0;
  currentPulseInterval = pulsePatterns[0].intervals[0];
  pulseWindowTimer = 0;
  pulseFeedback = { text: "", color: "#38bdf8", timer: 0 };
  pulseWaves.length = 0;
}

const keys = {
  left: false,
  right: false,
};

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyR" && (levelCompleted || gameOver)) {
    resetLevel();
  }
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    e.preventDefault();
    handlePulseActivate();
  }
  if (e.code === "ArrowLeft" || e.code === "KeyA") {
    keys.left = true;
  }
  if (e.code === "ArrowRight" || e.code === "KeyD") {
    keys.right = true;
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") {
    keys.left = false;
  }
  if (e.code === "ArrowRight" || e.code === "KeyD") {
    keys.right = false;
  }
});

function isColliding(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

canvas.addEventListener("pointerdown", () => {
  handlePulseActivate();
});

let lastTime = 0;

function update(deltaTime) {
  const dt = Math.min(deltaTime, 0.05);

  if (gameOver) return;

  if (!levelCompleted) {
    timeRemaining = Math.max(0, timeRemaining - dt);
    if (timeRemaining <= 0) {
      gameOver = true;
      return;
    }
  }

  // Update moving platforms
  for (const p of platforms) {
    p.dx = 0;
    if (!p.moving) continue;

    if (p.axis === "x") {
      const prevX = p.x;
      p.x += p.speed * p.dir * dt;
      if (p.x <= p.min) {
        p.x = p.min;
        p.dir = 1;
      } else if (p.x + p.width >= p.max + p.width) {
        p.x = p.max;
        p.dir = -1;
      }
      p.dx = p.x - prevX;
    } else if (p.axis === "y") {
      p.y += p.speed * p.dir * dt;
      if (p.y <= p.min) {
        p.y = p.min;
        p.dir = 1;
      } else if (p.y >= p.max) {
        p.y = p.max;
        p.dir = -1;
      }
    }
  }

  // Update moving hazards
  for (const h of movingHazards) {
    if (h.pattern === "horizontal") {
      h.x += h.speed * h.dir * dt;
      if (h.x <= h.minX) {
        h.x = h.minX;
        h.dir = 1;
      } else if (h.x + h.width >= h.maxX) {
        h.x = h.maxX - h.width;
        h.dir = -1;
      }
    } else if (h.pattern === "vertical") {
      h.y += h.speed * h.dir * dt;
      if (h.y <= h.minY) {
        h.y = h.minY;
        h.dir = 1;
      } else if (h.y + h.height >= h.maxY) {
        h.y = h.maxY - h.height;
        h.dir = -1;
      }
    }

    // Detect collision between character and moving hazard
    if (!levelCompleted && isColliding(player, h)) {
      player.x = 100;
      player.y = ground.y - player.height;
      player.vx = 0;
      player.vy = 0;
      score = Math.max(0, score - 50);
      pulseFeedback = { text: "HIT HAZARD! -50", color: "#ef4444", timer: 0.9 };
    }
  }

  // Update bass pulse timer using current rhythm interval
  pulseTimer += dt;
  if (pulseTimer >= currentPulseInterval) {
    pulseTimer -= currentPulseInterval;
    triggerBassPulse();
  }

  if (pulseWindowTimer > 0) {
    pulseWindowTimer = Math.max(0, pulseWindowTimer - dt);
  }

  if (pulseFeedback.timer > 0) {
    pulseFeedback.timer = Math.max(0, pulseFeedback.timer - dt);
  }

  // Update expanding bass pulse waves
  for (let i = pulseWaves.length - 1; i >= 0; i--) {
    const wave = pulseWaves[i];
    wave.radius += wave.speed * dt;
    wave.alpha = Math.max(0, 1 - wave.radius / wave.maxRadius);
    if (wave.radius >= wave.maxRadius) {
      pulseWaves.splice(i, 1);
    }
  }

  // Horizontal movement input
  player.vx = 0;
  if (keys.left) player.vx -= player.speed;
  if (keys.right) player.vx += player.speed;

  // Move horizontally and resolve obstacle collisions
  player.x += player.vx * dt;
  player.x = Math.max(0, Math.min(GAME_WIDTH - player.width, player.x));

  for (const obs of obstacles) {
    if (isColliding(player, obs)) {
      if (player.vx > 0) {
        player.x = obs.x - player.width;
      } else if (player.vx < 0) {
        player.x = obs.x + obs.width;
      }
    }
  }

  // Apply gravity and move vertically
  const prevBottom = player.y + player.height;
  player.vy += player.gravity * dt;
  player.y += player.vy * dt;

  // Platform landing collisions (one-way from above)
  for (const p of platforms) {
    const withinX = player.x + player.width > p.x && player.x < p.x + p.width;
    if (
      withinX &&
      player.vy >= 0 &&
      prevBottom <= p.y + 8 &&
      player.y + player.height >= p.y
    ) {
      player.y = p.y - player.height;
      if (p.dx) {
        player.x = Math.max(0, Math.min(GAME_WIDTH - player.width, player.x + p.dx));
      }
      if (Math.abs(player.vy) > 60) {
        player.vy = -player.vy * player.bounceFactor;
        player.isGrounded = false;
      } else {
        player.vy = 0;
        player.isGrounded = true;
      }

      // Reward landing on a platform for the first time
      if (!p.isTarget && !p.landed) {
        p.landed = true;
        score += 50;
        pulseFeedback = { text: "NICE LANDING +50!", color: "#38bdf8", timer: 0.7 };
      }

      // Track target platform completion
      if (p.isTarget && !p.reached) {
        p.reached = true;
        score += 250;
        pulseFeedback = { text: "TARGET PLATFORM +250!", color: "#facc15", timer: 0.9 };

        const allTargetsReached = platforms
          .filter((plat) => plat.isTarget)
          .every((plat) => plat.reached);

        if (!levelCompleted && allTargetsReached) {
          levelCompleted = true;
          score += 500;
          pulseFeedback = { text: "BOTH TARGETS REACHED!", color: "#34d399", timer: 2.0 };
        }
      }
    }
  }

  // Resolve vertical obstacle collisions
  for (const obs of obstacles) {
    if (isColliding(player, obs)) {
      if (player.vy > 0) {
        player.y = obs.y - player.height;
        if (Math.abs(player.vy) > 60) {
          player.vy = -player.vy * player.bounceFactor;
          player.isGrounded = false;
        } else {
          player.vy = 0;
          player.isGrounded = true;
        }
      } else if (player.vy < 0) {
        player.y = obs.y + obs.height;
        player.vy = 0;
      }
    }
  }

  // Ground collision & bounce
  if (player.y + player.height >= ground.y) {
    player.y = ground.y - player.height;
    if (Math.abs(player.vy) > 60) {
      player.vy = -player.vy * player.bounceFactor;
      player.isGrounded = false;
    } else {
      player.vy = 0;
      player.isGrounded = true;
    }
  }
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
    ctx.fillStyle = p.isTarget && p.reached ? "#10b981" : p.color;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.width, p.height, 6);
    ctx.fill();

    // Top highlight strip
    ctx.fillStyle = p.isTarget && p.reached ? "#34d399" : p.glow;
    ctx.fillRect(p.x + 6, p.y + 2, p.width - 12, 4);

    // Target platform indicator
    if (p.isTarget) {
      ctx.strokeStyle = p.reached ? "#34d399" : "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x - 2, p.y - 2, p.width + 4, p.height + 4, 8);
      ctx.stroke();

      ctx.fillStyle = p.reached ? "#34d399" : "#facc15";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.reached ? "✓ REACHED" : "★ TARGET", p.x + p.width / 2, p.y - 10);
    }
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

function drawPlayer() {
  if (playerSprite.complete && playerSprite.naturalWidth > 0) {
    ctx.drawImage(playerSprite, player.x, player.y, player.width, player.height);
  } else {
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(
      player.x + player.width / 2,
      player.y + player.height / 2,
      player.width / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function drawPulseWaves() {
  for (const wave of pulseWaves) {
    ctx.save();
    ctx.globalAlpha = wave.alpha;
    ctx.strokeStyle = wave.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(wave.x, wave.y, wave.radius, Math.PI, 0);
    ctx.stroke();

    // Inner secondary ring
    if (wave.radius > 20) {
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius * 0.7, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPulseUI() {
  // Simple pulse timing indicator at top-center
  const barWidth = 180;
  const barHeight = 12;
  const barX = GAME_WIDTH / 2 - barWidth / 2;
  const barY = 24;
  const progress = Math.min(1, pulseTimer / currentPulseInterval);
  const activePattern = pulsePatterns[patternIndex];

  ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barWidth, barHeight, 6);
  ctx.fill();

  ctx.fillStyle = pulseWindowTimer > 0 ? "#34d399" : activePattern.color;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barWidth * progress, barHeight, 6);
  ctx.fill();

  const targetPlatforms = platforms.filter((p) => p.isTarget);
  const reachedCount = targetPlatforms.filter((p) => p.reached).length;
  const remainingCount = targetPlatforms.length - reachedCount;

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `Level 5  |  Rhythm: ${activePattern.name}  |  Streak: ${rhythmStreak}x  |  Targets Left: ${remainingCount}  |  Score: ${score}`,
    GAME_WIDTH / 2,
    barY + 28
  );

  // Countdown timer at top-right
  ctx.save();
  ctx.fillStyle = timeRemaining <= 10 ? "#ef4444" : "#f8fafc";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`Time: ${Math.ceil(timeRemaining)}s`, GAME_WIDTH - 20, 32);
  ctx.restore();

  if (pulseFeedback.timer > 0) {
    ctx.fillStyle = pulseFeedback.color;
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText(pulseFeedback.text, player.x + player.width / 2, player.y - 16);
  }
}

function drawTargets() {
  for (const t of targets) {
    const cx = t.x + t.width / 2;
    const cy = t.y + t.height / 2;

    ctx.save();
    ctx.fillStyle = t.reached ? "#34d399" : "#facc15";
    ctx.beginPath();
    ctx.arc(cx, cy, t.width / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t.reached ? "✓" : "★", cx, cy + 1);
    ctx.restore();
  }
}

function drawLevelComplete() {
  if (!levelCompleted && !gameOver) return;

  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const boxW = 360;
  const boxH = 190;
  const boxX = GAME_WIDTH / 2 - boxW / 2;
  const boxY = GAME_HEIGHT / 2 - boxH / 2;

  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = gameOver ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = gameOver ? "#ef4444" : "#facc15";
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText(
    gameOver ? "GAME OVER" : "VICTORY!",
    GAME_WIDTH / 2,
    boxY + 46
  );

  ctx.fillStyle = gameOver ? "#fca5a5" : "#34d399";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(
    gameOver ? "Time's Up!" : "All 5 Levels Complete!",
    GAME_WIDTH / 2,
    boxY + 78
  );

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText(`Final Score: ${score}`, GAME_WIDTH / 2, boxY + 116);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(
    gameOver ? "Press R to Restart" : "Press R to Play Again",
    GAME_WIDTH / 2,
    boxY + 154
  );
  ctx.restore();
}

function drawMovingHazards() {
  for (const h of movingHazards) {
    const cx = h.x + h.width / 2;
    const cy = h.y + h.height / 2;
    const r = h.width / 2;

    ctx.save();
    ctx.fillStyle = h.color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", cx, cy + 1);
    ctx.restore();
  }
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawGround();
  drawPulseWaves();
  drawObstacles();
  drawMovingHazards();
  drawPlayer();
  drawPulseUI();
  drawLevelComplete();
}

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  update(deltaTime);
  draw();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
