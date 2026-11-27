import { useCallback, useEffect, useRef, useState } from "react";
import {
  Cartesian2,
  Cartesian3,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  type Viewer,
} from "cesium";

import {
  createRegionEntitySet,
  removeRegionEntities,
  updateRegionEntities,
} from "../lib/regionEntities";
import { positionsToRegionGeometry } from "../lib/regionGeometry";
import type { RegionGeometry } from "../types";

type UseRegionCreatorOptions = {
  viewer: Viewer | null;
  onComplete?: (geometry: RegionGeometry) => void;
};

export function useRegionCreator({
  viewer,
  onComplete,
}: UseRegionCreatorOptions) {
  const [positions, setPositions] = useState<Cartesian3[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const positionsRef = useRef<Cartesian3[]>([]);
  const entitiesRef = useRef(createRegionEntitySet());

  const updatePositions = useCallback((next: Cartesian3[]) => {
    positionsRef.current = next;
    setPositions(next);
  }, []);

  const clear = useCallback(() => {
    if (viewer && !viewer.isDestroyed()) {
      removeRegionEntities(viewer, entitiesRef.current);
    }

    entitiesRef.current = createRegionEntitySet();

    updatePositions([]);
    setIsDrawing(false);
    setIsComplete(false);
  }, [viewer, updatePositions]);

  const start = useCallback(() => {
    clear();
    setIsDrawing(true);
  }, [clear]);

  const pickPosition = useCallback(
    (screenPosition: Cartesian2): Cartesian3 | undefined => {
      if (!viewer || viewer.isDestroyed()) return undefined;

      const { scene } = viewer;

      // Prefer the rendered scene position when supported.
      if (scene.pickPositionSupported) {
        const picked = scene.pickPosition(screenPosition);

        if (picked) return picked;
      }

      // Fall back to picking against the globe.
      const ray = viewer.camera.getPickRay(screenPosition);

      return ray ? (scene.globe.pick(ray, scene) ?? undefined) : undefined;
    },
    [viewer],
  );

  const addPoint = useCallback(
    (position: Cartesian3) => {
      const next = [...positionsRef.current, position];

      updatePositions(next);

      if (viewer && !viewer.isDestroyed()) {
        updateRegionEntities(viewer, entitiesRef.current, next);
      }
    },
    [viewer, updatePositions],
  );

  const finish = useCallback(() => {
    const current = positionsRef.current;

    if (!isDrawing || current.length < 3) return;

    const geometry = positionsToRegionGeometry(current);

    setIsDrawing(false);
    setIsComplete(true);

    onComplete?.(geometry);
  }, [isDrawing, onComplete]);

  const cancel = useCallback(() => {
    clear();
  }, [clear]);

  useEffect(() => {
    if (!viewer || viewer.isDestroyed() || !isDrawing) return;

    const handler = new ScreenSpaceEventHandler(viewer.scene.canvas);

    handler.setInputAction((movement: { position: Cartesian2 }) => {
      const position = pickPosition(movement.position);

      if (position) {
        addPoint(position);
      }
    }, ScreenSpaceEventType.LEFT_CLICK);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        cancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      handler.destroy();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [viewer, isDrawing, pickPosition, addPoint, cancel]);

  // Remove all temporary Cesium entities when the hook unmounts
  // or the viewer changes.
  useEffect(() => {
    return () => {
      if (viewer && !viewer.isDestroyed()) {
        removeRegionEntities(viewer, entitiesRef.current);
      }

      entitiesRef.current = createRegionEntitySet();
    };
  }, [viewer]);

  return {
    positions,
    coordinates: positionsToRegionGeometry(positions).coordinates,
    isDrawing,
    isComplete,
    vertexCount: positions.length,
    start,
    finish,
    cancel,
    clear,
  };
}
