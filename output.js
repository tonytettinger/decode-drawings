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
    ctx.arc(x, z, currentDistancesFromCamera[BALLS[i].color], 0, Math.PI * 2);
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
  cameraLine.forEach(({ x, z }) => drawCircle(ctx, x, z, 0.5, "black"));
  ctx.restore();
}

function drawCircle(ctx, x, z, radius, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, z, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  fill && ctx.fill();
  stroke && ctx.stroke();
}
