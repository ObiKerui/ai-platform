export interface WindVector {
  /** Eastward wind velocity in metres per second. */
  u: number;

  /** Northward wind velocity in metres per second. */
  v: number;

  /** Wind speed in metres per second. */
  speed: number;

  /** Direction of travel, clockwise from north, in degrees. */
  direction: number;
}

export interface GeographicPosition {
  longitude: number;
  latitude: number;
}

export interface GeographicBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface WindVortex {
  longitude: number;
  latitude: number;

  /** Radius of influence in metres. */
  radius: number;

  /** Rotation strength in metres per second. */
  strength: number;

  /** Clockwise or anticlockwise rotation. */
  rotation: 1 | -1;
}

export interface WindField {
  bounds: GeographicBounds;
  sample(position: GeographicPosition): WindVector;
}

export interface WindRenderSettings {
  particleCount: number;
  particleSpeed: number;
  particleLifetime: number;
  trailLength: number;
  opacity: number;
  resolutionScale: number;
}

export interface WindGrid {
  /** Number of grid points horizontally. */
  width: number;

  /** Number of grid points vertically. */
  height: number;

  /** Longitude of the first grid point. */
  west: number;

  /** Latitude of the first grid point (northernmost row). */
  north: number;

  /** Distance between grid points, in degrees. */
  longitudeStep: number;
  latitudeStep: number;

  /**
   * Eastward wind velocity in m/s.
   * Row-major order, north to south.
   */
  u: Float32Array;

  /**
   * Northward wind velocity in m/s.
   * Row-major order, north to south.
   */
  v: Float32Array;
}
