function distance3D(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);
}

function circleRadius(area) {
  return Math.sqrt(area / Math.PI);
}

function mapValues(obj, fn) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v)]));
}

function estimateDistancesFromBalls(rgbCount) {
  const distancesFromBalls = { red: 0, green: 0, blue: 0 };
  const apparentBallRadii = mapValues(rgbCount, circleRadius);
  if (!initialApparentRadii) {
    initialApparentRadii = apparentBallRadii;
  }

  for (const color in apparentBallRadii) {
    const ratio = initialApparentRadii[color] / apparentBallRadii[color];
    distancesFromBalls[color] = ratio * INITIAL_DISTANCES_FROM_BALLS[color];
  }
  return distancesFromBalls;
}
