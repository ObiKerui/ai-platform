import { createWindField } from "../lib/wind-field";

import type {
  GeographicBounds,
  GeographicPosition,
  WindVector,
  WindVortex,
} from "../lib/wind-types";

// export const SYNTHETIC_WIND_BOUNDS: GeographicBounds = {
//   west: -12,
//   south: 48,
//   east: 4,
//   north: 60,
// };

export const SYNTHETIC_WIND_BOUNDS: GeographicBounds = {
  west: -180,
  south: -85,
  east: 180,
  north: 85,
};

const vortices: WindVortex[] = [
  {
    longitude: -4.5,
    latitude: 54.5,
    radius: 250_000,
    strength: 7,
    rotation: 1,
  },
  {
    longitude: 1.0,
    latitude: 51.5,
    radius: 180_000,
    strength: 5,
    rotation: -1,
  },
  {
    longitude: -8.0,
    latitude: 51.0,
    radius: 220_000,
    strength: 4,
    rotation: 1,
  },
];

function baseWind(position: GeographicPosition): WindVector {
  const { longitude, latitude } = position;

  // Prevailing wind.
  const baseU = -7;
  const baseV = 5;

  // Gentle spatial variation creates a less uniform wind field.
  const variationU = Math.sin(longitude * 0.8 + latitude * 0.4) * 2.5;
  const variationV = Math.cos(longitude * 0.6 - latitude * 0.7) * 2;

  const u = baseU + variationU;
  const v = baseV + variationV;

  const speed = Math.sqrt(u * u + v * v);

  return {
    u,
    v,
    speed,
    direction: ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360,
  };
}

export const syntheticWindField = createWindField({
  bounds: SYNTHETIC_WIND_BOUNDS,
  baseWind,
  vortices,
});
