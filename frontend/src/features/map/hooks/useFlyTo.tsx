// features/map/hooks/useFlyTo.ts

import { useCallback } from "react";
import * as Cesium from "cesium";

import { useCesium } from "./useCesium";

type FlyToOptions = {
  duration?: number;
  maximumHeight?: number;
};

type FlyToDestination = Cesium.Cartesian3 | Cesium.Rectangle;

export function useFlyTo() {
  const { viewer } = useCesium();

  return useCallback(
    (destination: FlyToDestination, options: FlyToOptions = {}) => {
      if (!viewer || viewer.isDestroyed()) return;

      viewer.camera.flyTo({
        destination,
        duration: options.duration ?? 1.5,
        maximumHeight: options.maximumHeight,
      });
    },
    [viewer],
  );
}
