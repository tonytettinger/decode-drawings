const BALL_RADIUS = [3, 3, 3];
const DISTANCE_BETWEEN_BALLS = 9;
const PEN_HEIGHT = 18;
const INITIAL_Z_OFFSET = 18;

const INITIAL_CAMERA_POSITION = {
  x: 0,
  y: PEN_HEIGHT,
  z: INITIAL_Z_OFFSET,
};

const BALLS = initializeBalls();
const INITIAL_DISTANCES_FROM_BALLS = {};
for (const ball of BALLS) {
  INITIAL_DISTANCES_FROM_BALLS[ball.color] = distance3D(
    ball,
    INITIAL_CAMERA_POSITION,
  );
}
const cameraLine = [];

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
