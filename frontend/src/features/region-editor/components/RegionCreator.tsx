import { useEffect, useRef, useState } from "react";

import { useCesium } from "@/features/map/hooks/useCesium";

import { useRegionCreator } from "../hooks/useRegionCreator";
import type { RegionGeometry } from "../types";
import {
  RegionEditorToolbar,
  type RegionEditorMode,
} from "./RegionEditorToolbar";

type RegionCreatorProps = {
  onComplete?: (geometry: RegionGeometry) => void;
  resetKey: number;
};

export function RegionCreator({ onComplete, resetKey }: RegionCreatorProps) {
  const { viewer } = useCesium();
  const [mode, setMode] = useState<RegionEditorMode>("idle");

  const previousResetKey = useRef(resetKey);

  const drawer = useRegionCreator({
    viewer,
    onComplete: (geometry) => {
      onComplete?.(geometry);
      setMode("complete");
    },
  });

  useEffect(() => {
    if (previousResetKey.current === resetKey) return;

    previousResetKey.current = resetKey;
    drawer.clear();
    setMode("idle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, drawer.clear]);

  const start = () => {
    drawer.start();
    setMode("drawing");
  };

  const cancel = () => {
    drawer.cancel();
    setMode("idle");
  };

  return (
    <RegionEditorToolbar
      mode={mode}
      vertexCount={drawer.vertexCount}
      onStart={start}
      onFinish={drawer.finish}
      onCancel={cancel}
    />
  );
}
