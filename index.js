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
const cameraPosition = { ...INITIAL_CAMERA_POSITION };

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

  const estimatedDistancesFromBalls = estimateDistancesFromBalls(rgbCount);
  const { x, z } = cameraPositionCoordinates(estimatedDistancesFromBalls);
  cameraLine.push({ x, z });
  cameraPosition.x = x;
  cameraPosition.z = z;

  segmentationCtx.putImageData(processedImageData, 0, 0);
  drawOutput(estimatedDistancesFromBalls);
  requestAnimationFrame(loop);
}
