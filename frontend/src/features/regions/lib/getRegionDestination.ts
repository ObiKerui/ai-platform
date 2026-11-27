// features/regions/lib/getRegionDestination.ts

import * as Cesium from "cesium";
import type { Region } from "@/entities/regions";

export function getRegionDestination(
  region: Region,
): Cesium.Rectangle | undefined {
  const geometry = region.geometry;

  if (!geometry) return undefined;

  const positions: number[] = [];

  function collect(value: unknown): void {
    if (!Array.isArray(value)) return;

    if (
      value.length >= 2 &&
      typeof value[0] === "number" &&
      typeof value[1] === "number"
    ) {
      positions.push(value[0], value[1]);
      return;
    }

    value.forEach(collect);
  }

  collect(geometry.coordinates);

  if (positions.length < 4) return undefined;

  const longitudes: number[] = [];
  const latitudes: number[] = [];

  for (let i = 0; i < positions.length; i += 2) {
    longitudes.push(positions[i]);
    latitudes.push(positions[i + 1]);
  }

  return Cesium.Rectangle.fromDegrees(
    Math.min(...longitudes),
    Math.min(...latitudes),
    Math.max(...longitudes),
    Math.max(...latitudes),
  );
}
