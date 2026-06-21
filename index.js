const BALL_RADIUS = 3;
const DISTANCE_BETWEEN_BALLS = 9;
const PEN_HEIGHT = 18;
const INITIAL_Z_OFFSET = 18;

const INITIAL_CAMERA_POSITION = {
  x: 0,
  y: PEN_HEIGHT,
  z: INITIAL_Z_OFFSET,
};

const uploadVideoButton = document.querySelector("#video-upload");
const video = document.getElementById("video-player");
const videoCanvas = document.getElementById("video-canvas");
const segmentationCanvas = document.getElementById("segmentation-canvas");
const outputCanvas = document.getElementById("output-canvas");
const BALLS = initializeBalls();
drawOutput();

uploadVideoButton.addEventListener("change", (e) => {
  const media = URL.createObjectURL(e.srcElement.files[0]);
  video.src = media;
  video.play();
});

video.addEventListener("loadeddata", initCanvas);

function initCanvas() {
  videoCanvas.width = video.videoWidth;
  videoCanvas.height = video.videoHeight;
  segmentationCanvas.width = video.videoWidth;
  segmentationCanvas.height = video.videoHeight;
  loop();
}

function loop() {
  const videoCtx = videoCanvas.getContext("2d");
  const segmentationCtx = segmentationCanvas.getContext("2d");
  videoCtx.drawImage(video, 0, 0);
  const imageData = videoCtx.getImageData(
    0,
    0,
    video.videoWidth,
    video.videoHeight,
  );
  let rgbCount = [0, 0, 0];
  const processedImageData = processImageData(
    imageData,
    segmentationCtx,
    rgbCount,
  );
  console.log(rgbCount);
  const rgbRadiuses = rgbCount.map((color) => circleRadius(color));
  console.log(rgbRadiuses);
  segmentationCtx.putImageData(processedImageData, 0, 0);
  requestAnimationFrame(loop);
}

function circleRadius(area) {
  return Math.sqrt(area / Math.PI);
}

function processImageData(imageData, segmentationCtx, rgbCount) {
  const { width, height, data } = imageData;
  const outputData = segmentationCtx.createImageData(width, height);
  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];

    const newPoint = activateImagePoints(red, green, blue, 50, rgbCount);

    outputData.data.set(newPoint, i);
  }

  return outputData;
}

function activateImagePoints(r, g, b, activation, rgbCount) {
  const diffR = r - (g + b) / 2;
  const diffG = g - (r + b) / 2;
  const diffB = b - (r + g) / 2;
  const newR = diffR > activation ? 255 : 0;
  const newG = diffG > activation ? 255 : 0;
  const newB = diffB > activation ? 255 : 0;
  if (newR) rgbCount[0] += 1;
  if (newG) rgbCount[1] += 1;
  if (newB) rgbCount[2] += 1;
  return [newR, newG, newB, 255];
}

function initializeBalls() {
  const triangleLength = DISTANCE_BETWEEN_BALLS;
  const left = -triangleLength / 2;
  const right = triangleLength / 2;
  const triangleHeight = (triangleLength * Math.sqrt(3)) / 2;
  const bottom = PEN_HEIGHT - triangleHeight / 3;
  const top = PEN_HEIGHT + (triangleHeight / 3) * 2;

  const radius = BALL_RADIUS;

  return [
    { x: 0, y: top, z: 0, color: "red", radius },
    { x: left, y: bottom, z: 0, color: "blue", radius },
    { x: right, y: bottom, z: 0, color: "green", radius },
  ];
}

function drawOutput() {
  const ctx = outputCanvas.getContext("2d");

  ctx.textBaseline = "top";
  ctx.font = "10px Arial";
  ctx.fillText("Top view", 5, 5);
  ctx.save();
  ctx.translate(outputCanvas.width / 2, outputCanvas.height / 2);
  ctx.scale(1, 1);

  for (let i = BALLS.length - 1; i >= 0; i--) {
    const { x, z, color, radius } = BALLS[i];
    ctx.beginPath();
    ctx.arc(x, z, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  ctx.beginPath();
  const { x, z } = INITIAL_CAMERA_POSITION;
  ctx.arc(x, z, 2, 0, Math.PI * 2);
  ctx.fillStyle = "black";
  ctx.fill();
  ctx.restore();
}
