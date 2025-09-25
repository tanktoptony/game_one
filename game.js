const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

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
    speed: 5
};

// Container object for platforms
const gameContainer = document.getElementById('game-container');

function createPlatform(x, y, width, height) {
    const platform = document.createElement('div');
    platform.classList.add('platform');
    platform.style.left = '${x}px';
    platform.style.top = '${y}px';
    platform.style.width = '${width}px';
    platform.style.height = '${height}px';
}

// Input handling
let keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
window.addEventListener('keyup', (e) =>{
    keys[e.key] = false;
});

// Game loop

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Update game state

function update() {
    if (keys['ArrowUp']) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown']) {
        player.y += player.speed;
    }
    if (keys['ArrowLeft']) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight']) {
        player.x += player.speed;
    }

// Keep player in bounds

if (player.x < 0) player.x = 0;
if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
if (player.y < 0) player.y = 0;
if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;
}

// Draw game elements
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw a few sample platforms
    createPlatform(50, 500, 200, 20);
    createPlatform(250, 400, 150, 20);
    createPlatform(450, 300, 100, 20);
}

// Start game
gameLoop();