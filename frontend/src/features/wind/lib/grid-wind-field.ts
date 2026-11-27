import type {
  GeographicBounds,
  GeographicPosition,
  WindField,
  WindGrid,
  WindVector,
} from "./wind-types";

function interpolate(a: number, b: number, amount: number): number {
  return a + (b - a) * amount;
}

function getWindComponents(
  grid: WindGrid,
  position: GeographicPosition,
): { u: number; v: number } {
  const { width, height, west, north, longitudeStep, latitudeStep, u, v } =
    grid;

  // Wrap longitude into the grid's 360-degree range.
  const longitude = (((position.longitude - west) % 360) + 360) % 360;

  const x = longitude / longitudeStep;
  const y = (north - position.latitude) / latitudeStep;

  const x0 = Math.floor(x) % width;
  const x1 = (x0 + 1) % width;

  const y0 = Math.max(0, Math.min(height - 1, Math.floor(y)));
  const y1 = Math.min(y0 + 1, height - 1);

  const tx = x - Math.floor(x);
  const ty = Math.max(0, Math.min(1, y - Math.floor(y)));

  const index = (row: number, column: number) => row * width + column;

  const u00 = u[index(y0, x0)];
  const u10 = u[index(y0, x1)];
  const u01 = u[index(y1, x0)];
  const u11 = u[index(y1, x1)];

  const v00 = v[index(y0, x0)];
  const v10 = v[index(y0, x1)];
  const v01 = v[index(y1, x0)];
  const v11 = v[index(y1, x1)];

  const topU = interpolate(u00, u10, tx);
  const bottomU = interpolate(u01, u11, tx);

  const topV = interpolate(v00, v10, tx);
  const bottomV = interpolate(v01, v11, tx);

  return {
    u: interpolate(topU, bottomU, ty),
    v: interpolate(topV, bottomV, ty),
  };
}

export function createGridWindField(grid: WindGrid): WindField {
  const bounds: GeographicBounds = {
    west: -180,
    east: 180,
    south: -90,
    north: 90,
  };

  return {
    bounds,

    sample(position: GeographicPosition): WindVector {
      const { u, v } = getWindComponents(grid, position);

      const speed = Math.sqrt(u * u + v * v);

      const direction = ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360;

      return {
        u,
        v,
        speed,
        direction,
      };
    },
  };
}
