const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gravity = 0.8;
const jumpStrength = -18;

// Set canvas dimensions
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const world = {
  width: 5000,
  height: canvas.height
};

let startTime = Date.now();
let elapsedTime = 0;
let coinsCollected = 0;
let totalCoins = 10;

let score = 0;
let levelsCompleted = 0;

// --------------------------------------------------
// PLAYER
// --------------------------------------------------
const player = {
  x: 50,
  y: world.height - 80,
  width: 30,
  height: 30,
  color: 'purple',
  speed: 5,
  vx: 0,
  vy: 0,
  jumping: false,
  dropThrough: null,
  standingOn: null,
  dropCooldown: 0
};

// --------------------------------------------------
// CAMERA
// --------------------------------------------------
let cameraX = 0;
function updateCamera() {
  const centerX = canvas.width / 2;
  cameraX = player.x - centerX;

  if (cameraX < 0) cameraX = 0;
  if (cameraX > world.width - canvas.width) {
    cameraX = world.width - canvas.width;
  }
}

// --------------------------------------------------
// PLATFORM GENERATION
// --------------------------------------------------
function generatePlatforms() {
  const platforms = [];
  const minWidth = 80;
  const maxWidth = 180;
  const maxJumpHeight = 200;
  const maxJumpDistance = 280;
  const minY = 100;
  const maxY = world.height - 50;

  const start = { x: 50, y: world.height - 60, width: 200, height: 20 };
  platforms.push(start);

  let lastX = start.x;
  let lastY = start.y;
  for (let i = 0; i < 4; i++) {
    const width = Math.floor(Math.random() * (maxWidth - minWidth)) + minWidth;
    const x = lastX + Math.floor(Math.random() * 120) + 100;
    const y = world.height - (100 + Math.floor(Math.random() * 60));
    platforms.push({ x, y, width, height: 20 });
    lastX = x;
    lastY = y;
  }

  while (lastX < world.width - 400) {
    const width = Math.floor(Math.random() * (maxWidth - minWidth)) + minWidth;
    let nextX = lastX + Math.floor(Math.random() * (maxJumpDistance - 120)) + 120;
    let nextY = lastY - Math.floor(Math.random() * (maxJumpHeight - 80)) + 80;

    if (nextX - lastX < 100) nextX = lastX + 100;
    if (Math.abs(nextY - lastY) < 40) nextY = lastY - 40;

    if (nextY < minY) nextY = minY;
    if (nextY > maxY) nextY = maxY;

    platforms.push({ x: nextX, y: nextY, width, height: 20 });
    lastX = nextX;
    lastY = nextY;
  }

  const exitPlatform = {
    x: world.width - 200,
    y: 100,
    width: 150,
    height: 20,
    isExit: true
  };
  platforms.push(exitPlatform);

  let feederY = exitPlatform.y + 120;
while (feederY < world.height - 100) {
  platforms.push({
    x: exitPlatform.x - 150,
    y: feederY,
    width: 140,
    height: 20
  });
  feederY += 150; // was 200
}


  const extraCount = 40;
  for (let i = 0; i < extraCount; i++) {
    const width = Math.floor(Math.random() * (maxWidth - minWidth)) + minWidth;
    const x = Math.floor(Math.random() * (world.width - width - 50)) + 50;
    const y = Math.floor(Math.random() * (maxY - minY)) + minY;

    const overlap = platforms.some(p =>
      x < p.x + p.width &&
      x + width > p.x &&
      y < p.y + p.height &&
      y + 20 > p.y
    );

    if (!overlap) {
      platforms.push({ x, y, width, height: 20 });
    }
  }

  return platforms;
}

let platforms = generatePlatforms();

// --------------------------------------------------
// ITEMS
// --------------------------------------------------
function generateItems(platforms, count) {
  const items = [];
  const maxJumpHeight = 200;
  const maxJumpDistance = 280;

  function isReachable(p) {
    return !p.isExit && platforms.some(other =>
      p !== other &&
      Math.abs(p.x - other.x) <= maxJumpDistance &&
      Math.abs(p.y - other.y) <= maxJumpHeight
    );
  }

  const reachablePlatforms = platforms.filter(isReachable);

  for (let i = 0; i < count; i++) {
    if (reachablePlatforms.length === 0) break;
    const p = reachablePlatforms[Math.floor(Math.random() * reachablePlatforms.length)];
    items.push({
      x: p.x + p.width / 2 - 10,
      y: p.y - 20,
      size: 20,
      collected: false,
      platform: p
    });
  }

  return items;
}

let items = generateItems(platforms, 10);

// --------------------------------------------------
// INPUT HANDLING
// --------------------------------------------------
let keys = {};
window.addEventListener('keydown', e => { keys[e.key] = true; });
window.addEventListener('keyup', e => { keys[e.key] = false; });

document.addEventListener("keydown", e => {
  if (e.code === "Space") {
    if (keys['ArrowDown'] && player.standingOn) {
      player.dropThrough = player.standingOn;
      player.dropCooldown = 12;
      player.jumping = true;
      player.vy = 5;
    } else if (!player.jumping) {
      player.vy = jumpStrength;
      player.jumping = true;
    }
  }
});

// --------------------------------------------------
// GAME LOOP
// --------------------------------------------------
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// --------------------------------------------------
// UPDATE
// --------------------------------------------------
function update() {
  if (keys['ArrowLeft']) player.x -= player.speed;
  if (keys['ArrowRight']) player.x += player.speed;

  if (player.dropCooldown > 0) player.dropCooldown--;

  
// Update elapsed time (in seconds)
  elapsedTime = Math.floor((Date.now() - startTime) / 1000);

  let nextY = player.y + player.vy + gravity;
  let onPlatform = false;
  player.standingOn = null;

  platforms.forEach(p => {
    if (p === player.dropThrough && player.dropCooldown > 0) return;

    if (
      player.x < p.x + p.width &&
      player.x + player.width > p.x &&
      player.y + player.height <= p.y &&
      nextY + player.height >= p.y
    ) {
      player.y = p.y - player.height;
      player.vy = 0;
      player.jumping = false;
      onPlatform = true;
      player.standingOn = p;
      if (player.dropCooldown <= 0) player.dropThrough = null;
    }
  });

  if (!onPlatform) {
    player.vy += gravity;
    player.y += player.vy;
  }

  if (player.y + player.height > world.height) {
    player.y = world.height - player.height;
    player.vy = 0;
    player.jumping = false;
  }

  if (player.x < 0) player.x = 0;
  if (player.x + player.width > world.width) {
    player.x = world.width - player.width;
  }

  // Item pickup (inside update)
items.forEach(item => {
  if (!item.collected &&
      player.x < item.x + item.size &&
      player.x + player.width > item.x &&
      player.y < item.y + item.size &&
      player.y + player.height > item.y) {
    item.collected = true;
    coinsCollected++;
    score += 100;  // 🪙 100 points per coin
    console.log("Picked up treasure! Total: " + coinsCollected);
  }
});



  // Exit check (requires all coins)
  // Exit check (requires all coins)
const exit = platforms.find(p => p.isExit);
if (exit &&
    coinsCollected >= totalCoins &&
    player.x + player.width > exit.x &&
    player.x < exit.x + exit.width &&
    player.y + player.height === exit.y) {

  console.log("Level complete! Loading new level...");

  levelsCompleted++;
  score += 500;

  // Reset player
  player.x = 50;
  player.y = world.height - 80;
  player.vx = 0;
  player.vy = 0;
  player.jumping = false;
  player.dropThrough = null;
  player.standingOn = null;

  // 🎯 Difficulty scaling
  totalCoins = 10 + levelsCompleted * 2; // +2 coins each level
  world.width = 5000 + levelsCompleted * 500; // world gets wider
  player.speed = 5 + Math.floor(levelsCompleted / 3); // player moves faster every 3 levels

  // Generate new platforms & items with scaled values
  platforms = generatePlatforms();
  items = generateItems(platforms, totalCoins);

  coinsCollected = 0;
  cameraX = 0;
}


  updateCamera();
}


// --------------------------------------------------
// DRAW
// --------------------------------------------------
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // --- Background Sky ---
  ctx.fillStyle = "#87CEEB";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // --- Far Mountains ---
  ctx.fillStyle = "#556B8B";
  for (let i = 0; i < 8; i++) {
    let mountainX = (i * 800) - (cameraX * 0.15);
    ctx.beginPath();
    ctx.moveTo(mountainX, world.height);
    ctx.lineTo(mountainX + 400, world.height - 250);
    ctx.lineTo(mountainX + 800, world.height);
    ctx.closePath();
    ctx.fill();
  }

  // --- Mid Hills ---
  ctx.fillStyle = "#228B22";
  for (let i = 0; i < 12; i++) {
    let hillX = (i * 600) - (cameraX * 0.3);
    ctx.beginPath();
    ctx.arc(hillX, world.height, 400, 0, Math.PI, true);
    ctx.fill();
  }

  // --- Foreground Grass/Trees (behind platforms & player) ---
  for (let i = 0; i < 20; i++) {
    let fgX = (i * 300) - (cameraX * 0.6);

    // grass
    ctx.fillStyle = "#006400";
    ctx.fillRect(fgX, world.height - 40, 80, 40);

    // tree trunk
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(fgX + 30, world.height - 100, 20, 60);

    // tree top
    ctx.fillStyle = "#006400";
    ctx.beginPath();
    ctx.arc(fgX + 40, world.height - 120, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Platforms ---
  platforms.forEach(p => {
  if (p.isExit) {
    if (coinsCollected < totalCoins) {
      ctx.fillStyle = "gray"; // locked exit
    } else {
      ctx.fillStyle = "blue"; // unlocked exit
    }
  } else {
    ctx.fillStyle = "green";
  }
  ctx.fillRect(p.x - cameraX, p.y, p.width, p.height);
});


  // --- Items ---
  items.forEach(item => {
    if (!item.collected) {
      ctx.fillStyle = "gold";
      ctx.fillRect(item.x - cameraX, item.y, item.size, item.size);
    }
  });

  // --- Player ---
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x - cameraX, player.y, player.width, player.height);

  // --- Foreground Overlay (in front of player) ---
  ctx.fillStyle = "rgba(0, 100, 0, 0.6)";
  for (let i = 0; i < 15; i++) {
    let vineX = (i * 400) - (cameraX * 0.8);
    ctx.fillRect(vineX, 0, 30, world.height);
  }

  // Extra bushes
  ctx.fillStyle = "rgba(34,139,34,0.7)";
  for (let i = 0; i < 20; i++) {
    let bushX = (i * 250) - (cameraX * 0.7);
    ctx.beginPath();
    ctx.arc(bushX, world.height - 20, 50, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- HUD ---
    ctx.fillStyle = "black";
    ctx.font = "20px Arial";
    ctx.fillText("Time: " + elapsedTime + "s", 20, 30);
    ctx.fillText("Coins: " + coinsCollected + " / " + totalCoins, 20, 60);
    ctx.fillText("Score: " + score, 20, 90);
    ctx.fillText("Level: " + (levelsCompleted + 1), 20, 120);

    if (coinsCollected < totalCoins) {
    ctx.fillStyle = "red";
    ctx.fillText("Collect all coins to unlock exit!", 20, 150);
    }

}

// --------------------------------------------------
// START GAME
// --------------------------------------------------
gameLoop();
