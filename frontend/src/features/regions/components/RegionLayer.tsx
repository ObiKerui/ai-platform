import { useCesium } from "@/features/map/hooks/useCesium";
import { useEffect } from "react";
import * as Cesium from "cesium";
import type { Region } from "@/entities/regions";
import type { PolygonCoordinates, Position } from "@/entities/regions/types";

interface RegionLayerProps {
  region: Region;
  color?: Cesium.Color;
}

function createHierarchy(rings: PolygonCoordinates): Cesium.PolygonHierarchy {
  const toPositions = (ring: Position[]) =>
    Cesium.Cartesian3.fromDegreesArray(
      ring.flatMap(([lon, lat]) => [lon, lat]),
    );

  return new Cesium.PolygonHierarchy(
    toPositions(rings[0]),
    rings
      .slice(1)
      .map((ring) => new Cesium.PolygonHierarchy(toPositions(ring))),
  );
}

export function RegionLayer({
  region,
  color = Cesium.Color.YELLOW,
}: RegionLayerProps) {
  const { getViewer } = useCesium();

  useEffect(() => {
    const viewer = getViewer();

    if (!viewer || viewer.isDestroyed()) return;

    const { id: region_id, geometry, active } = region;

    const polygons: PolygonCoordinates[] =
      geometry.type === "Polygon"
        ? [geometry.coordinates as PolygonCoordinates]
        : [...(geometry.coordinates as PolygonCoordinates[])];

    const entities = polygons.map((rings, index) =>
      viewer.entities.add({
        id: `${region_id}-${index}`,
        name: region_id,
        show: active,
        polygon: {
          hierarchy: createHierarchy(rings),
          material: color.withAlpha(0.25),
          outline: true,
          outlineColor: color,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
      }),
    );

    viewer.scene.requestRender();

    return () => {
      if (viewer.isDestroyed()) return;

      for (const entity of entities) {
        viewer.entities.remove(entity);
      }

      viewer.scene.requestRender();
    };
  }, [getViewer, region, color]);

  return null;
}
