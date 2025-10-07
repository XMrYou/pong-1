// HTML interaksjon -----------------------------------------------------------
const canvas = document.getElementById("canvas"); // Give me a canvas.
const brush = canvas.getContext("2d"); // Give me a brush.

// GAME VARIABLES -------------------------------------------------------------
const MIN_SPEED = 2;
const MAX_SPEED = 4;

const PADDLE_PADDING = 10;
const PADDLE_WIDTH = 20;
const PADDLE_HEIGHT = 75;

const NPC_SPEED = 3;

const CENTER = canvas.width / 2;
const RIGHT_BORDER = canvas.width;
const LEFT_BORDER = 0;

const ball = {
  x: 310,
  y: 230,
  radius: 10,
  color: "#FFFFFF",
  speedX: 0,
  speedY: 0,
};

const paddle = {
  x: PADDLE_PADDING,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#daff33",
};

const npcPaddle = {
  x: canvas.width - PADDLE_PADDING - PADDLE_WIDTH,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#ff33e4ff",
};

const pitch = {
  x: 0,
  y: 0,
  width: canvas.width,
  height: canvas.height,
  color: "#000",
};

let leftScore = 0;
let rightScore = 0;

let gameDuration = 90;
let startTime = null;
let gameOver = false;

let npcFrozen = false;
let npcFreezeEndTime = 0;

// GAME ENGINE ----------------------------------------------------------------
function update() {
if (gameOver) {
    draw();
    return;
  }

  let currentTime = Date.now();
  let elapsedTime = (currentTime - startTime) / 1000;

  if (elapsedTime >= gameDuration) {
    gameOver = true;
    draw();
    return;
  }

  moveBall(ball);
  movePaddle(npcPaddle);
  keepBallOnPitch(ball);
  dealWithColision(paddle, ball);
  dealWithColision(npcPaddle, ball);
  draw();
  requestAnimationFrame(update);
}

function draw() {
  clearCanvas();
  drawPitch(pitch);
  drawBall(ball);
  drawPaddle(paddle);
  drawPaddle(npcPaddle);
}

function init() {
  centerVericalyItemIn(paddle, canvas);
  centerVericalyItemIn(npcPaddle, canvas);
  giveBallRandomSpeed(ball);
  startTime = Date.now(); // Start the countdown timer
  update();
}

init();

// GAME FUNCTIONS -------------------------------------------------------------

function movePaddle(paddle) {

  //paddle.y = ball.y - paddle.height * 0.5;
  if (paddle === npcPaddle) {
  if (npcFrozen) {
  if (Date.now() < npcFreezeEndTime) {
      return;
  } else {
    npcFrozen = false;
    }
  }
}

  let delta = ball.y - (paddle.y + paddle.height * 0.5);
  if (delta < 0) {
    paddle.y -= NPC_SPEED;
  } else {
    paddle.y += NPC_SPEED;
  }
}

function keepBallOnPitch(ball) {
  const leftBorder = ball.radius;
  const rightBorder = canvas.width - ball.radius;
  const topBorder = 0 + ball.radius;
  const bottomBorder = canvas.height - ball.radius;

  if (ball.x < leftBorder) {
    rightScore++;
    putBallInCenterOfPitch(ball);
    giveBallRandomSpeed(ball);
  }

  if (ball.x > rightBorder) {
    leftScore++;
    putBallInCenterOfPitch(ball);
    giveBallRandomSpeed(ball);
  }

  if (ball.y <= topBorder || ball.y >= bottomBorder) {
    ball.speedY = ball.speedY * -1;
  }
}


function putBallInCenterOfPitch(ball) {
  ball.x = (canvas.width - ball.radius * 2) * 0.5;
  ball.y = (canvas.height - ball.radius * 2) / 2;
}

function giveBallRandomSpeed(ball) {
  ball.speedX = randomNumberBetween(MAX_SPEED, MIN_SPEED);
  ball.speedY = randomNumberBetween(MAX_SPEED, MIN_SPEED);

  if (Math.random() > 0.5) {
    ball.speedX = ball.speedX * -1;
  }
  if (Math.random() > 0.5) {
    ball.speedY = ball.speedY * -1;
  }
}

function dealWithColision(paddle, ball) {
  const paddleTop = paddle.y;
  const paddleBottom = paddle.y + paddle.height;
  let paddleBorder = paddle.x + paddle.width + ball.radius;
  let isRightSide = false;
  let isLeftSide = false;

  if (ball.x > CENTER && paddle.x > CENTER) {
    isRightSide = true;
    paddleBorder = paddle.x - ball.radius;
} 
  else if (ball.x < CENTER && paddle.x < CENTER) {
    isLeftSide = true;
}

  let changeVector = false;
  if (inBounds(ball.y, paddleTop, paddleBottom)) {
    changeVector =
    (isRightSide && ball.x >= paddleBorder) ||
    (isLeftSide && ball.x <= paddleBorder);
}

  if (changeVector) {
  ball.speedX = ball.speedX * -1.05;
  let paddleCenter = paddle.y + paddle.height / 2;
  let difference = ball.y - paddleCenter;
  let normalized = difference / (paddle.height / 2);
  let maxYSpeed = 5;
  ball.speedY = normalized * maxYSpeed;

  console.log("Deflection! New speedY:", ball.speedY);
}
}

function moveBall(ball) {
  ball.x = ball.x + ball.speedX;
  ball.y = ball.y + ball.speedY;
}

function drawBall(ball) {
  brush.beginPath();
  brush.fillStyle = ball.color;
  brush.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
  brush.fill();
}

function drawPaddle(paddle) {
  brush.fillStyle = paddle.color;
  brush.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawPitch(pitch) {
  brush.fillStyle = pitch.color;
  brush.fillRect(pitch.x, pitch.y, pitch.width, pitch.height);

  brush.fillStyle = "white";
  brush.fillRect(pitch.width * 0.5, 0, 4, pitch.height);

  brush.font = "50px serif";
  brush.fillText("P1", 140, 50, 140);

  brush.font = "50px serif";
  brush.fillText("P2", 450, 50, 140);

  brush.font = "40px sans-serif";
  brush.fillStyle = "#ffffff";
  brush.fillText(leftScore, 155, 90);
  brush.fillText(rightScore, 465, 90); 

// Time and Game Over
 if (!gameOver) {
 let currentTime = Date.now();
 let elapsedTime = (currentTime - startTime) / 1000;
 let timeLeft = Math.max(0, Math.ceil(gameDuration - elapsedTime));
  brush.font = "30px monospace";
  brush.fillText(`Time ${timeLeft}s`, canvas.width / 2 - 75, 40);
} 
 else {
  brush.font = "50px serif";
  brush.fillStyle = "#ec0808ff";
  brush.textAlign = "center";
  brush.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
  brush.textAlign = "start"; // reset alignment
}
}

// UTILITY FUNCTIONS ----------------------------------------------------------

canvas.addEventListener("mousemove", onMouseMove);

document.addEventListener("keydown", function (event) {
  let key = event.key.toLowerCase();

  if (key === "l") {
    // Freezes NPC paddle
    npcFrozen = true;
    npcFreezeEndTime = Date.now() + 2000;
  }

  if (key === "c") {
    // Moves the P1 paddle towards the ball
    paddle.y = ball.y - paddle.height / 2;
  }

  if (key === "+") {
  // Makes the ball bigger
    ball.radius += 5;
  }

  if (key === "-") {
  // Makes the ball smaller
    ball.radius -= 5;
  if (ball.radius < 5) {
      ball.radius = 5;
}
}
});

function onMouseMove(event) {
  paddle.y = event.offsetY;
}

function randomNumberBetween(max, min) {
  return Math.round(Math.random() * (max - min)) + min;
}

function centerVericalyItemIn(item, target) {
  item.y = target.height * 0.5 - item.height * 0.5;
}

function clearCanvas() {
  brush.clearRect(0, 0, canvas.width, canvas.height);
}

function inBounds(value, min, max) {
  return value >= min && value <= max;
}

