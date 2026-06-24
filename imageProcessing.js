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
  const b = currentDistancesFromCamera.blue;
  const c = currentDistancesFromCamera.green;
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
  if (newR) rgbCount.red += 1;
  if (newG) rgbCount.green += 1;
  if (newB) rgbCount.blue += 1;
  return [newR, newG, newB, 255];
}
