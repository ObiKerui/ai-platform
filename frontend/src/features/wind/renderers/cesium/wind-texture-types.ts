export const WIND_TEXTURE_SIZE = 256;

export interface WindTextureBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export const DEFAULT_WIND_BOUNDS: WindTextureBounds = {
  west: -12,
  south: 48,
  east: 4,
  north: 60,
};
