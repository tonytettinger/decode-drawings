const uploadVideoButton = document.querySelector("#video-upload");
const video = document.getElementById("video-player");
const videoCanvas = document.getElementById("video-canvas");
const segmentationCanvas = document.getElementById("segmentation-canvas");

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
