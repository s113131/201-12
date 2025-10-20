const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Game State ---
let score = 0;
let highScore = localStorage.getItem('racingGameHighScore') || 0;
let gameLevel = 1;
const scoreThresholds = [1000, 2500, 4500, 7000, 10000];
const speedUpMessage = {
    text: '加速!',
    visible: false,
    timer: 0
};

// --- Player Car ---
const playerCar = {
    width: 50,
    height: 80,
    x: (canvas.width - 50) / 2,
    y: canvas.height - 80 - 20,
    speed: 7,
    color: 'red'
};

function drawCar(car) {
    ctx.fillStyle = car.color;
    ctx.fillRect(car.x, car.y, car.width, car.height);
    const cabinWidth = car.width * 0.8;
    const cabinHeight = car.height * 0.5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(car.x + (car.width - cabinWidth) / 2, car.y + car.height * 0.1, cabinWidth, cabinHeight);
}

// --- Obstacles ---
let obstacles = [];
const obstacleCar = {
    width: 50,
    height: 80,
    speed: 5
};
let frameCount = 0;
const obstacleColors = ['blue', 'green', 'purple', 'orange', 'gray'];

function spawnObstacle() {
    const x = Math.random() * (canvas.width - obstacleCar.width);
    const color = obstacleColors[Math.floor(Math.random() * obstacleColors.length)];
    obstacles.push({ x: x, y: -obstacleCar.height, width: obstacleCar.width, height: obstacleCar.height, color: color });
}

// --- Controls ---
const keys = { ArrowLeft: false, ArrowRight: false };
document.addEventListener('keydown', (e) => { if (e.key in keys) keys[e.key] = true; });
document.addEventListener('keyup', (e) => { if (e.key in keys) keys[e.key] = false; });

// --- Game Loop & Logic ---
let animationFrameId;

function update() {
    if (keys.ArrowLeft && playerCar.x > 0) playerCar.x -= playerCar.speed;
    if (keys.ArrowRight && playerCar.x < canvas.width - playerCar.width) playerCar.x += playerCar.speed;

    score++;

    const nextThreshold = scoreThresholds[gameLevel - 1];
    if (nextThreshold && score > nextThreshold) {
        gameLevel++;
        obstacleCar.speed += 1.5;
        speedUpMessage.visible = true;
        speedUpMessage.timer = 120; // 2 seconds at 60fps
    }

    if (speedUpMessage.visible) {
        speedUpMessage.timer--;
        if (speedUpMessage.timer <= 0) speedUpMessage.visible = false;
    }

    frameCount++;
    if (frameCount % 60 === 0) spawnObstacle();

    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.y += obstacleCar.speed;

        if (obs.y > canvas.height) {
            obstacles.splice(i, 1);
            continue;
        }

        if (playerCar.x < obs.x + obs.width && playerCar.x + playerCar.width > obs.x && playerCar.y < obs.y + obs.height && playerCar.y + playerCar.height > obs.y) {
            if (score > highScore) localStorage.setItem('racingGameHighScore', score);
            cancelAnimationFrame(animationFrameId);
            alert(`遊戲結束！\n您的分數: ${score}\n最高分: ${localStorage.getItem('racingGameHighScore') || score}`);
            document.location.reload();
            return;
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`分數: ${score}`, 20, 40);
    ctx.fillText(`最高分: ${highScore}`, 20, 70);

    drawCar(playerCar);
    for (const obs of obstacles) drawCar(obs);

    if (speedUpMessage.visible) {
        ctx.font = 'bold 60px Arial';
        ctx.fillStyle = 'rgba(255, 255, 0, 0.8)';
        ctx.textAlign = 'center';
        ctx.fillText(speedUpMessage.text, canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    update();
    draw();
    animationFrameId = requestAnimationFrame(gameLoop);
}

gameLoop();