import { useCallback, useEffect, useRef, useState } from "react";

import { useCesium } from "@/features/map/hooks/useCesium";
import { useMapSettingsStore } from "@/features/map/stores/useMapSettings";

import { loadWindGrid } from "../lib/load-wind-grid";
import { syntheticWindField } from "../data/synthetic-wind";
import { createGridWindField } from "../lib/grid-wind-field";
import type { WindField } from "../lib/wind-types";
import { createWindPrimitive } from "../renderers/cesium/wind-primitive";
import { WindParticles } from "./WindParticles";
import { WindArrows } from "./WindArrows";
import { WindStreamlines } from "./WindStreamlines";

type WindVisual = "surface" | "particles" | "streamlines";

export function WindLayer() {
  const { viewer } = useCesium();
  const setWindState = useMapSettingsStore((state) => state.setWindState);

  const [windField, setWindField] = useState<WindField>(syntheticWindField);
  const readyVisuals = useRef(new Set<WindVisual>());

  const markVisualReady = useCallback(
    (visual: WindVisual) => {
      readyVisuals.current.add(visual);

      if (readyVisuals.current.size === 3) {
        setWindState("ready");
      }
    },
    [setWindState],
  );
  const markParticlesReady = useCallback(
    () => markVisualReady("particles"),
    [markVisualReady],
  );
  const markStreamlinesReady = useCallback(
    () => markVisualReady("streamlines"),
    [markVisualReady],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadWindData() {
      try {
        const grid = await loadWindGrid("/wind/wind-grid.bin");

        if (cancelled) return;

        const field = createGridWindField(grid);

        setWindField(field);

        console.info("GFS wind grid loaded", {
          width: grid.width,
          height: grid.height,
        });
      } catch (error) {
        console.error("Failed to load GFS wind grid:", error);
      }
    }

    void loadWindData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!viewer || viewer.isDestroyed()) return;

    const primitive = createWindPrimitive({
      windField,
      opacity: 0.8,
    });

    viewer.scene.primitives.add(primitive);
    viewer.scene.requestRender();
    markVisualReady("surface");

    return () => {
      if (viewer.isDestroyed()) return;

      viewer.scene.primitives.remove(primitive);
      viewer.scene.requestRender();
    };
  }, [markVisualReady, viewer, windField]);

  return (
    <>
      {/* <WindParticles
        windField={windField}
        particleCount={3500}
        particleSpeed={1000}
        onReady={markParticlesReady}
      /> */}
      <WindArrows
        windField={windField}
        onReady={markParticlesReady}
        arrowCount={1000}
      />
      <WindStreamlines
        windField={windField}
        spacing={5}
        onReady={markStreamlinesReady}
      />
    </>
  );
}
