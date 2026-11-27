import type { Position } from "@/entities/regions/types";

export type RegionCoordinate = {
  longitude: number;
  latitude: number;
};

export type RegionGeometry = {
  coordinates: RegionCoordinate[];
};

export type RegionEditorMode = "idle" | "drawing" | "editing";

export interface RegionCreate {
  name: string;
  description: string | null;
  geometry: {
    type: "Polygon";
    coordinates: Position[][];
  };
  properties: Record<string, string | number | boolean>;
}
