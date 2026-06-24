const uploadVideoButton = document.querySelector("#video-upload");
const video = document.getElementById("video-player");
const videoCanvas = document.getElementById("video-canvas");
const segmentationCanvas = document.getElementById("segmentation-canvas");
const outputCanvas = document.getElementById("output-canvas");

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
let initialApparentRadii;
let cameraPosition = { ...INITIAL_CAMERA_POSITION };
let distancesFromBalls = { red: 0, green: 0, blue: 0 };

function loop() {
  const rgbCount = { red: 0, green: 0, blue: 0 };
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

  const apparentBallRadii = mapValues(rgbCount, circleRadius);
  if (!initialApparentRadii) {
    initialApparentRadii = apparentBallRadii;
  }

  for (const color in apparentBallRadii) {
    const ratio = initialApparentRadii[color] / apparentBallRadii[color];
    distancesFromBalls[color] = ratio * INITIAL_DISTANCES_FROM_BALLS[color];
  }

  const { x, z } = cameraPositionCoordinates(distancesFromBalls);
  cameraLine.push({ x, z });
  cameraPosition.x = x;
  cameraPosition.z = z;
  segmentationCtx.putImageData(processedImageData, 0, 0);
  drawOutput(distancesFromBalls);
  requestAnimationFrame(loop);
}
