const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gravity = 0.8;
const jumpStrength = -15;

const world = {
  width: 5000,    // make this as wide as you want the level
  height: canvas.height
};

// Set canvas dimensions
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Player object
const player = {
    x: 50,
    y: 50,
    width: 30,
    height: 30,
    color: 'purple',
    speed: 5,
    vx: 0, 
    vy: 0, 
    jumping: false
};

let cameraX = 0;

function updateCamera() {
  // Keep player in the center-ish of the screen
  const centerX = canvas.width / 2;
  cameraX = player.x - centerX;

  // Clamp so camera doesn’t scroll before start or past end
  if (cameraX < 0) cameraX = 0;
  if (cameraX > world.width - canvas.width) {
    cameraX = world.width - canvas.width;
  }
}

// Platform randomization and generation

function generateHorizontalPlatforms(count) {
  const platforms = [];
  const minWidth = 80;
  const maxWidth = 200;
  const minGapX = 120;  // horizontal distance between platforms
  const maxGapX = 300;
  const minY = canvas.height - 250;
  const maxY = canvas.height - 50;

  let currentX = 50;

  for (let i = 0; i < count; i++) {
    const width = Math.floor(Math.random() * (maxWidth - minWidth)) + minWidth;
    const x = currentX;
    const y = Math.floor(Math.random() * (maxY - minY)) + minY;

    platforms.push({ x, y, width, height: 20 });

    currentX += Math.floor(Math.random() * (maxGapX - minGapX)) + minGapX;
    if (currentX > world.width - 200) break; // stop if too far right
  }

  return platforms;
}

const platforms = generateHorizontalPlatforms(40);


// Input handling
let keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
window.addEventListener('keyup', (e) =>{
    keys[e.key] = false;
});

document.addEventListener("keydown", e => {
  if (e.code === "Space" && !player.jumping) {
    player.vy = jumpStrength;
    player.jumping = true;
  }
});


// Game loop

function gameLoop() {
    update();
    draw();
    updateCamera();
    requestAnimationFrame(gameLoop);
}

// Update game state

function update() {
    if (keys['ArrowLeft']) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight']) {
        player.x += player.speed;
    }

    // Apply gravity
    player.vy += gravity;
    player.y += player.vy;

    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
        player.vy = 0;
        player.jumping = false;
    }

    checkPlatformCollisions();
    // Keep player in bounds

    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}

// Draw game elements
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.fillStyle = "#eee";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Platforms
  ctx.fillStyle = "green";
  platforms.forEach(p => {
    ctx.fillRect(p.x - cameraX, p.y, p.width, p.height);
  });

  // Player
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x - cameraX, player.y, player.width, player.height);
}


function checkPlatformCollisions() {
    platforms.forEach(p => {
        if (
            player.x < p.x + p.width &&
            player.x + player.width > p.x &&
            player.y + player.height <= p.y &&
            player.y + player.height + player.vy >= p.y
        ) {
            player.y = p.y - player.height;
            player.vy = 0;
            player.jumping = false;
        }
    });
}

// Start game
gameLoop();