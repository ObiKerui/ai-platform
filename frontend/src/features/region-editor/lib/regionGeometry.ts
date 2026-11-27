import { Cartesian3, Cartographic, Math as CesiumMath } from "cesium";

import type { RegionGeometry, RegionCoordinate } from "../types";
import type { Region } from "@/entities/regions";

export function positionsToRegionGeometry(
  positions: Cartesian3[],
): RegionGeometry {
  const coordinates: RegionCoordinate[] = positions.map((position) => {
    const cartographic = Cartographic.fromCartesian(position);

    return {
      longitude: CesiumMath.toDegrees(cartographic.longitude),
      latitude: CesiumMath.toDegrees(cartographic.latitude),
    };
  });

  if (coordinates.length >= 3) {
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];

    if (
      first &&
      last &&
      (first.longitude !== last.longitude || first.latitude !== last.latitude)
    ) {
      coordinates.push({ ...first });
    }
  }

  return { coordinates };
}

export function regionGeometryToPositions(
  geometry: RegionGeometry,
): Cartesian3[] {
  const coordinates = [...geometry.coordinates];

  // The editor stores an open list of vertices; GeoJSON closes its ring.
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];

  if (
    first &&
    last &&
    coordinates.length > 1 &&
    first.longitude === last.longitude &&
    first.latitude === last.latitude
  ) {
    coordinates.pop();
  }

  return coordinates.map(({ longitude, latitude }) =>
    Cartesian3.fromDegrees(longitude, latitude),
  );
}

export function toRegionGeometry(region: Region): RegionGeometry {
  const ring = region.geometry.coordinates[0];

  if (!ring || !Array.isArray(ring[0])) {
    throw new Error("Expected a Polygon geometry");
  }

  return {
    coordinates: (ring as [number, number][]).map(([longitude, latitude]) => ({
      longitude,
      latitude,
    })),
  };
}
