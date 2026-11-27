import { applyVortices } from "./wind-vortices";

import type {
  GeographicBounds,
  GeographicPosition,
  WindField,
  WindVector,
  WindVortex,
} from "./wind-types";

export interface WindFieldOptions {
  bounds: GeographicBounds;
  baseWind: (position: GeographicPosition) => WindVector;
  vortices?: WindVortex[];
}

export function createWindField(options: WindFieldOptions): WindField {
  const vortices = options.vortices ?? [];

  return {
    bounds: { ...options.bounds },

    sample(position: GeographicPosition): WindVector {
      const base = options.baseWind(position);

      return applyVortices(position, base, vortices);
    },
  };
}
