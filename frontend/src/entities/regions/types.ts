export type Position = [number, number];
export type PolygonCoordinates = Position[][];

export interface Region {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: PolygonCoordinates | PolygonCoordinates[];
  };
  properties: Record<string, string | number | boolean>;
  created_at: string;
  updated_at: string;
}

export interface ListFilters {
  user_id?: string;
}
