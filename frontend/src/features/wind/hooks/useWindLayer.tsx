import { useEffect, useMemo, useRef } from "react";
import { WindLayer as CesiumWindLayer } from "cesium-wind-layer";

import { useCesium } from "@/features/map/hooks/useCesium";

import type { WindField, WindOptions } from "../lib/wind-types";

interface UseWindLayerProps {
  windData?: WindField;
  visible?: boolean;
  options?: Partial<WindOptions>;
}

// const DEFAULT_OPTIONS: WindOptions = {
//   particleCount: 10_000,
//   particleHeight: 1000,
//   speedFactor: 1,
//   lineWidth: {
//     min: 1,
//     max: 2,
//   },
//   opacity: 0.8,
//   lineLength: {
//     min: 20,
//     max: 100,
//   },
//   dropRate: 0.003,
//   colors: ["#ffffff", "#7dd3fc", "#38bdf8", "#0ea5e9"],
// };

const DEFAULT_OPTIONS: WindOptions = {
  particleCount: 2_500,
  particleHeight: 1000,
  speedFactor: 5,
  lineWidth: { min: 2, max: 3 },
  opacity: 0.8,
  lineLength: { min: 50, max: 150 },
  dropRate: 0.003,
  colors: ["#ffffff", "#7dd3fc", "#38bdf8", "#0ea5e9"],
};

export function useWindLayer({
  windData,
  visible = true,
  options,
}: UseWindLayerProps) {
  const { getViewer } = useCesium();

  const layerRef = useRef<CesiumWindLayer | null>(null);

  const config = useMemo(
    () => ({
      ...DEFAULT_OPTIONS,
      ...options,
      particlesTextureSize: Math.ceil(
        Math.sqrt(options?.particleCount ?? DEFAULT_OPTIONS.particleCount),
      ),
      useViewerBounds: true,
      dynamic: true,
    }),
    [options],
  );

  // Create and destroy renderer.
  useEffect(() => {
    const viewer = getViewer();

    if (!viewer || viewer.isDestroyed() || !windData) return;

    const layer = new CesiumWindLayer(viewer, windData, config);

    layer.add();
    layer.show = visible;

    layerRef.current = layer;

    return () => {
      console.log("Wind layer cleanup", {
        destroyed: layer.isDestroyed(),
        layer,
      });

      // Temporarily skip remove() and destroy().
      layerRef.current = null;
    };
    //   if (!layer.isDestroyed()) {
    //     layer.destroy();
    //   }

    //   if (layerRef.current === layer) {
    //     layerRef.current = null;
    //   }
    // };
  }, [getViewer, windData, config]);

  // Update visibility independently.
  useEffect(() => {
    const layer = layerRef.current;

    if (!layer || layer.isDestroyed()) return;

    layer.show = visible;
  }, [visible]);
}
