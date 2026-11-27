import {
  Cartesian3,
  Color,
  ConstantPositionProperty,
  ConstantProperty,
  Entity,
  PolygonHierarchy,
  type Viewer,
} from "cesium";

export type RegionEntitySet = {
  vertices: Entity[];
  polygon: Entity | null;
  polyline: Entity | null;
};

export function createRegionEntitySet(): RegionEntitySet {
  return {
    vertices: [],
    polygon: null,
    polyline: null,
  };
}

export function updateRegionEntities(
  viewer: Viewer,
  entities: RegionEntitySet,
  positions: Cartesian3[],
): void {
  // Keep one vertex entity per position.
  while (entities.vertices.length > positions.length) {
    const entity = entities.vertices.pop();

    if (entity) {
      viewer.entities.remove(entity);
    }
  }

  while (entities.vertices.length < positions.length) {
    entities.vertices.push(
      viewer.entities.add({
        position: new ConstantPositionProperty(Cartesian3.ZERO),
        point: {
          pixelSize: 10,
          color: Color.WHITE,
          outlineColor: Color.BLACK,
          outlineWidth: 2,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      }),
    );
  }

  // Update vertex positions.
  positions.forEach((position, index) => {
    const vertex = entities.vertices[index];

    if (vertex) {
      vertex.position = new ConstantPositionProperty(position);
    }
  });

  // Create or update the outline.
  if (positions.length >= 2) {
    if (!entities.polyline) {
      entities.polyline = viewer.entities.add({
        polyline: {
          positions: new ConstantProperty([...positions]),
          width: 3,
          material: Color.CYAN,
          clampToGround: true,
        },
      });
    } else if (entities.polyline.polyline) {
      entities.polyline.polyline.positions = new ConstantProperty([
        ...positions,
      ]);
    }
  } else if (entities.polyline) {
    viewer.entities.remove(entities.polyline);
    entities.polyline = null;
  }

  // Create or update the filled polygon.
  if (positions.length >= 3) {
    if (!entities.polygon) {
      entities.polygon = viewer.entities.add({
        polygon: {
          hierarchy: new ConstantProperty(new PolygonHierarchy([...positions])),
          material: Color.CYAN.withAlpha(0.3),
          outline: true,
          outlineColor: Color.CYAN,
        },
      });
    } else if (entities.polygon.polygon) {
      entities.polygon.polygon.hierarchy = new ConstantProperty(
        new PolygonHierarchy([...positions]),
      );
    }
  } else if (entities.polygon) {
    viewer.entities.remove(entities.polygon);
    entities.polygon = null;
  }

  viewer.scene.requestRender();
}

export function removeRegionEntities(
  viewer: Viewer,
  entities: RegionEntitySet,
): void {
  for (const vertex of entities.vertices) {
    viewer.entities.remove(vertex);
  }

  entities.vertices = [];

  if (entities.polyline) {
    viewer.entities.remove(entities.polyline);
    entities.polyline = null;
  }

  if (entities.polygon) {
    viewer.entities.remove(entities.polygon);
    entities.polygon = null;
  }

  viewer.scene.requestRender();
}
