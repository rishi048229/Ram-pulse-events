/**
 * Simple least-squares linear regression.
 * @param {Array<{x: number, y: number}>} dataPoints
 * @returns {{slope: number, intercept: number}}
 */
export function linearRegression(dataPoints) {
  const n = dataPoints.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  if (n === 1) return { slope: 0, intercept: dataPoints[0].y };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

  for (const { x, y } of dataPoints) {
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  }

  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) return { slope: 0, intercept: sumY / n };

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}
