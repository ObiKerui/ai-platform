import type { GeographicPosition, WindVector } from "./wind-types";

export interface ParticleState {
  longitude: number;
  latitude: number;
  age: number;
  lifetime: number;
  size: number;
  brightness: number;
  trailHistory: GeographicPosition[];
  trailTimer: number;
}

export interface WindDisplacement {
  longitudeDegrees: number;
  latitudeDegrees: number;
}

export const EARTH_RADIUS = 6_371_000;

export const TRAIL_LENGTH = 12;
export const TRAIL_SAMPLE_INTERVAL = 0.36;
export const TRAIL_OPACITY = 0.65;
export const TRAIL_PIXEL_SIZE = 2.5;

export function createParticleState(
  position: GeographicPosition,
): ParticleState {
  return {
    longitude: position.longitude,
    latitude: position.latitude,
    age: 0,
    lifetime: 8 + Math.random() * 12,
    size: 2.5 + Math.random() * 2,
    brightness: 0.7 + Math.random() * 0.3,
    trailHistory: [],
    trailTimer: 0,
  };
}

export function getWindDisplacement(
  position: GeographicPosition,
  wind: WindVector,
  particleSpeed: number,
  deltaTime: number,
): WindDisplacement {
  const latitudeRadians = (position.latitude * Math.PI) / 180;
  const metresPerDegreeLatitude = (Math.PI / 180) * EARTH_RADIUS;
  const metresPerDegreeLongitude =
    metresPerDegreeLatitude * Math.max(Math.cos(latitudeRadians), 0.01);

  return {
    longitudeDegrees:
      (wind.u * particleSpeed * deltaTime) / metresPerDegreeLongitude,
    latitudeDegrees:
      (wind.v * particleSpeed * deltaTime) / metresPerDegreeLatitude,
  };
}

export function getTrailPixelSize(index: number, scale = 1): number {
  return TRAIL_PIXEL_SIZE * (1 - index / TRAIL_LENGTH) * scale;
}

export function getParticleAlpha(
  age: number,
  lifetime: number,
  brightness: number,
): number {
  const progress = age / lifetime;
  const fadeIn = Math.min(progress * 5, 1);
  const fadeOut = Math.min((1 - progress) * 3, 1);

  return Math.max(fadeIn * fadeOut * brightness, 0);
}

function getZoomOutProgress(cameraHeight: number): number {
  return Math.max(
    0,
    Math.min((cameraHeight - 100_000) / (5_000_000 - 100_000), 1),
  );
}

export function getParticleSizeScale(cameraHeight: number): number {
  return 1 + getZoomOutProgress(cameraHeight) * 1.5;
}

export function getParticleSpeedScale(cameraHeight: number): number {
  return 1 + getZoomOutProgress(cameraHeight);
}
