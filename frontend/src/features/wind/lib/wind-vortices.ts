import type { GeographicPosition, WindVector, WindVortex } from "./wind-types";

const EARTH_RADIUS = 6_371_000;

/**
 * Calculates local east/north displacement in metres.
 */
function getLocalDisplacement(
  position: GeographicPosition,
  vortex: GeographicPosition,
) {
  const latitude = (position.latitude * Math.PI) / 180;
  const deltaLatitude = ((position.latitude - vortex.latitude) * Math.PI) / 180;

  const deltaLongitude =
    ((position.longitude - vortex.longitude) * Math.PI) / 180;

  return {
    x: deltaLongitude * EARTH_RADIUS * Math.cos(latitude),
    y: deltaLatitude * EARTH_RADIUS,
  };
}

/**
 * Adds the velocity contribution of a collection of vortices.
 */
export function applyVortices(
  position: GeographicPosition,
  wind: WindVector,
  vortices: WindVortex[],
): WindVector {
  let u = wind.u;
  let v = wind.v;

  for (const vortex of vortices) {
    const { x, y } = getLocalDisplacement(position, vortex);

    const distance = Math.sqrt(x * x + y * y);

    if (distance < 1 || distance > vortex.radius * 3) {
      continue;
    }

    // Gaussian-like falloff gives a smooth vortex boundary.
    const normalizedDistance = distance / vortex.radius;

    const falloff = Math.exp(-2 * normalizedDistance * normalizedDistance);

    const influence = vortex.strength * falloff * vortex.rotation;

    // Tangential velocity around the vortex centre.
    const tangentX = -y / distance;
    const tangentY = x / distance;

    u += tangentX * influence;
    v += tangentY * influence;
  }

  const speed = Math.sqrt(u * u + v * v);

  return {
    u,
    v,
    speed,
    direction: ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360,
  };
}
