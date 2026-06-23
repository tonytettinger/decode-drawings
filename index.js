const BALL_RADIUS = [3, 3, 3];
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
const INITIAL_DISTANCES_FROM_BALLS = BALLS.map((b) =>
  distance3D(b, INITIAL_CAMERA_POSITION),
);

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
let initialApparentRadii = null;
let cameraPosition = { ...INITIAL_CAMERA_POSITION };
let cameraLine = [];

function loop() {
  const rgbCount = [0, 0, 0];

  const videoCtx = videoCanvas.getContext("2d");
  const segmentationCtx = segmentationCanvas.getContext("2d");
  videoCtx.drawImage(video, 0, 0);
  const imageData = videoCtx.getImageData(
    0,
    0,
    video.videoWidth,
    video.videoHeight,
  );

  const processedImageData = processImageData(
    imageData,
    segmentationCtx,
    rgbCount,
  );
  const apparentRGBRadii = rgbCount.map((colorCount) =>
    circleRadius(colorCount),
  );

  const apparentBallRadii = [
    apparentRGBRadii[0], // red
    apparentRGBRadii[2], // blue
    apparentRGBRadii[1], // green
  ];
  if (!initialApparentRadii) {
    initialApparentRadii = apparentBallRadii;
  }

  const ratios = INITIAL_DISTANCES_FROM_BALLS.map(
    (distance, idx) => distance / initialApparentRadii[idx],
  );

  const currentDistancesFromCamera = calculateCurrentDistancesFromCamera(
    apparentBallRadii,
    ratios,
  );

  const { x, z } = cameraPositionCoordinates(currentDistancesFromCamera);
  cameraPosition.x = x;
  cameraPosition.z = z;
  cameraLine.push({ x, z });
  segmentationCtx.putImageData(processedImageData, 0, 0);
  drawOutput(currentDistancesFromCamera);

  requestAnimationFrame(loop);
}

function calculateCurrentDistancesFromCamera(apparent_radii, ratios) {
  return apparent_radii.map((radius, idx) => radius * ratios[idx]);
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

function cameraPositionCoordinates(currentDistancesFromCamera) {
  const b = currentDistancesFromCamera[1];
  const c = currentDistancesFromCamera[2];
  const a = DISTANCE_BETWEEN_BALLS;
  const x = (b ** 2 - c ** 2 - a ** 2) / (2 * a);
  const z = Math.sqrt(c ** 2 - x ** 2);
  const compensatedX = x + DISTANCE_BETWEEN_BALLS / 2;
  return { x: compensatedX, z };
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

  return [
    { x: 0, y: top, z: 0, color: "red", radius: BALL_RADIUS[0] },
    { x: left, y: bottom, z: 0, color: "blue", radius: BALL_RADIUS[1] },
    { x: right, y: bottom, z: 0, color: "green", radius: BALL_RADIUS[2] },
  ];
}

function drawOutput(currentDistancesFromCamera) {
  const ctx = outputCanvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;

  const rect = outputCanvas.getBoundingClientRect();
  outputCanvas.width = rect.width * dpr;
  outputCanvas.height = rect.height * dpr;

  ctx.textBaseline = "top";
  ctx.font = "18px Arial";
  ctx.fillText("Top view", 5, 5);
  ctx.save();
  ctx.translate(outputCanvas.width / 2, outputCanvas.height / 2);
  ctx.scale(dpr * 4, dpr * 4);

  for (let i = BALLS.length - 1; i >= 0; i--) {
    const { color, radius, x, z } = BALLS[i];
    ctx.beginPath();
    ctx.arc(x, z, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, z, currentDistancesFromCamera[i], 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  //camera
  ctx.beginPath();
  const { x: initialX, z: initialZ } = cameraPosition;
  ctx.arc(initialX, initialZ, 1, 0, Math.PI * 2);
  ctx.fillStyle = "black";
  ctx.fill();

  //camera line
  for (let i = 0; i < cameraLine.length; i++) {
    const { x: cameraX, z: cameraZ } = cameraLine[i];
    ctx.beginPath();
    ctx.arc(cameraX, cameraZ, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = "black";
    ctx.fill();
  }
  ctx.restore();
}
function distance3D(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);
}
