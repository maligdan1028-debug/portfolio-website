// Continuous helix: wrapping happens outside the visible viewport, never across it.
export const wrap = (value: number, length: number) => ((value % length) + length) % length;
export function spiralPose(index: number, position: number, count: number, speed = 0, angularStep = 0.74) {
  const t = wrap(index - position + count / 2, count) - count / 2;
  const angle = t * angularStep;
  const depth = Math.cos(angle);
  const size = .74 + .30 * (depth + 1) / 2;
  return {
    t, x: Math.sin(angle) * 300,
    y: t * 102 + (1 - depth) * 32,
    depth: depth * 220,
    pitch: -18 * (1 - depth),
    yaw: angle * 180 / Math.PI,
    roll: -Math.sin(angle) * 7,
    scale: size,
    z: Math.round((depth + 1) * 100),
    bend: 18 + Math.abs(Math.sin(angle)) * 32 + Math.max(-10, Math.min(14, speed * 5)),
  };
}
// Project a sheet curved in depth, including its visible edge-on silhouette.
export function curvedFrame(bend: number, yaw = 0) {
  const angle = yaw * Math.PI / 180;
  const points: string[] = [];
  const project = (x: number, y: number) => {
    const z = bend * (1 - (x / 145) ** 2);
    const rx = x * Math.cos(angle) + z * Math.sin(angle);
    const rz = -x * Math.sin(angle) + z * Math.cos(angle);
    const perspective = 760 / (760 - rz);
    points.push(`${(150 + rx * perspective).toFixed(3)} ${(97 + (y + z * .12) * perspective).toFixed(3)}`);
  };
  const corners = [[135, -78, -90], [135, 78, 0], [-135, 78, 90], [-135, -78, 180]];
  for (let c = 0; c < 4; c++) {
    const [cx, cy, start] = corners[c];
    for (let j = 0; j <= 8; j++) {
      const theta = (start + j * 90 / 8) * Math.PI / 180;
      project(cx + Math.cos(theta) * 10, cy + Math.sin(theta) * 10);
    }
    const endAngle = (start + 90) * Math.PI / 180;
    const endX = cx + Math.cos(endAngle) * 10;
    const endY = cy + Math.sin(endAngle) * 10;
    const next = corners[(c + 1) % 4];
    const nextAngle = next[2] * Math.PI / 180;
    const nextX = next[0] + Math.cos(nextAngle) * 10;
    const nextY = next[1] + Math.sin(nextAngle) * 10;
    for (let j = 1; j < 24; j++) project(endX + (nextX - endX) * j / 24, endY + (nextY - endY) * j / 24);
  }
  return `M${points.join(' L')} Z`;
}
