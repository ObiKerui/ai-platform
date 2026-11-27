import type { Position } from "@/entities/regions/types";
import type { RegionGeometry } from "@/features/region-editor/types";
import type { RegionCreate } from "../types";

export function toRegionCreatePayload(region: RegionGeometry): RegionCreate {
  const coordinates: Position[] = region.coordinates.map(
    ({ longitude, latitude }): Position => [longitude, latitude],
  );

  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];

  const ring: Position[] =
    first && last && (first[0] !== last[0] || first[1] !== last[1])
      ? [...coordinates, first]
      : coordinates;

  return {
    name: "New region",
    description: null,
    geometry: {
      type: "Polygon",
      coordinates: [ring], // Position[][] — one ring containing positions
    },
    properties: {},
  };
}
