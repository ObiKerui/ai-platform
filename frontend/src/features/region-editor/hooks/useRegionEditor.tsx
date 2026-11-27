import { useCallback, useEffect, useRef, useState } from "react";
import {
  Cartesian2,
  Cartesian3,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
} from "cesium";
import * as Cesium from "cesium";

import type { RegionGeometry } from "../types";
import {
  positionsToRegionGeometry,
  regionGeometryToPositions,
} from "../lib/regionGeometry";
import {
  createRegionEntitySet,
  removeRegionEntities,
  updateRegionEntities,
} from "../lib/regionEntities";

type UseRegionEditorOptions = {
  viewer: Cesium.Viewer | null;
  onComplete?: (geometry: RegionGeometry) => void;
};

export function useRegionEditor({
  viewer,
  onComplete,
}: UseRegionEditorOptions) {
  const [positions, setPositions] = useState<Cartesian3[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  const positionsRef = useRef<Cartesian3[]>([]);
  const entitiesRef = useRef(createRegionEntitySet());
  const draggingIndexRef = useRef<number | null>(null);
  const previousRotateEnabledRef = useRef<boolean | null>(null);

  const updatePositions = useCallback((next: Cartesian3[]) => {
    positionsRef.current = next;
    setPositions(next);
  }, []);

  const clear = useCallback(() => {
    if (viewer && !viewer.isDestroyed()) {
      removeRegionEntities(viewer, entitiesRef.current);
    }

    entitiesRef.current = createRegionEntitySet();
    draggingIndexRef.current = null;
    updatePositions([]);
    setIsEditing(false);
  }, [viewer, updatePositions]);

  const load = useCallback(
    (geometry: RegionGeometry) => {
      // Loading a different region replaces the current working copy.
      if (viewer && !viewer.isDestroyed()) {
        removeRegionEntities(viewer, entitiesRef.current);
      }

      entitiesRef.current = createRegionEntitySet();
      draggingIndexRef.current = null;
      updatePositions(regionGeometryToPositions(geometry));
      setIsEditing(true);
    },
    [viewer, updatePositions],
  );

  const pickPosition = useCallback(
    (screenPosition: Cartesian2): Cartesian3 | undefined => {
      if (!viewer) return undefined;

      const { scene } = viewer;

      if (scene.pickPositionSupported) {
        const picked = scene.pickPosition(screenPosition);
        if (picked) return picked;
      }

      const ray = viewer.camera.getPickRay(screenPosition);

      return ray ? (scene.globe.pick(ray, scene) ?? undefined) : undefined;
    },
    [viewer],
  );

  const finish = useCallback(() => {
    const current = positionsRef.current;
    if (!isEditing || current.length < 3) return;

    setIsEditing(false);
    onComplete?.(positionsToRegionGeometry(current));
  }, [isEditing, onComplete]);

  const cancel = useCallback(() => {
    clear();
  }, [clear]);

  // Keep the preview entities in sync with the working geometry.
  useEffect(() => {
    if (!viewer || viewer.isDestroyed() || !isEditing) return;

    updateRegionEntities(viewer, entitiesRef.current, positions);
  }, [viewer, isEditing, positions]);

  // Remove the preview when editing ends or this hook unmounts.
  useEffect(() => {
    if (!viewer || !isEditing) return;

    return () => {
      if (!viewer.isDestroyed()) {
        removeRegionEntities(viewer, entitiesRef.current);
      }

      entitiesRef.current = createRegionEntitySet();
    };
  }, [viewer, isEditing]);

  // Handle dragging of existing vertex handles.
  useEffect(() => {
    if (!viewer || !isEditing) return;

    const handler = new ScreenSpaceEventHandler(viewer.scene.canvas);
    const controller = viewer.scene.screenSpaceCameraController;

    handler.setInputAction((movement: { position: Cartesian2 }) => {
      const picked = viewer.scene.pick(movement.position);
      const entity = picked?.id as Cesium.Entity | undefined;
      const index = entity ? entitiesRef.current.vertices.indexOf(entity) : -1;

      if (index < 0) return;

      draggingIndexRef.current = index;
      previousRotateEnabledRef.current = controller.enableRotate;
      controller.enableRotate = false;
    }, ScreenSpaceEventType.LEFT_DOWN);

    handler.setInputAction((movement: { endPosition: Cartesian2 }) => {
      const index = draggingIndexRef.current;
      if (index === null) return;

      const position = pickPosition(movement.endPosition);
      if (!position) return;

      const next = [...positionsRef.current];
      next[index] = position;
      updatePositions(next);
    }, ScreenSpaceEventType.MOUSE_MOVE);

    const stopDragging = () => {
      draggingIndexRef.current = null;

      if (previousRotateEnabledRef.current !== null) {
        controller.enableRotate = previousRotateEnabledRef.current;
        previousRotateEnabledRef.current = null;
      }
    };

    handler.setInputAction(stopDragging, ScreenSpaceEventType.LEFT_UP);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancel();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      stopDragging();
      handler.destroy();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [viewer, isEditing, pickPosition, updatePositions, cancel]);

  useEffect(() => {
    return () => {
      if (viewer && !viewer.isDestroyed()) {
        removeRegionEntities(viewer, entitiesRef.current);
      }
    };
  }, [viewer]);

  return {
    positions,
    coordinates: positionsToRegionGeometry(positions).coordinates,
    vertexCount: positions.length,
    isEditing,
    load,
    finish,
    cancel,
    clear,
  };
}
