import { useEffect, useRef } from "react";

import { useCesium } from "@/features/map/hooks/useCesium";

import { useRegionEditor } from "../hooks/useRegionEditor";
import type { RegionGeometry } from "../types";
import {
  RegionEditorToolbar,
  type RegionEditorMode,
} from "./RegionEditorToolbar";

type RegionEditorProps = {
  geometry: RegionGeometry;
  onComplete?: (geometry: RegionGeometry) => void;
  resetKey: number;
};

export function RegionEditor({
  geometry,
  onComplete,
  resetKey,
}: RegionEditorProps) {
  const { viewer } = useCesium();
  const previousResetKey = useRef(resetKey);

  const editor = useRegionEditor({
    viewer,
    onComplete,
  });

  // Load the existing region when the editing session starts.
  useEffect(() => {
    if (!viewer) return;

    editor.load(geometry);

    // Geometry is the initial value for this editing session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewer, editor.load]);

  // Reset the editing session when requested by the parent.
  useEffect(() => {
    if (previousResetKey.current === resetKey) return;

    previousResetKey.current = resetKey;
    editor.clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, editor.clear]);

  const mode: RegionEditorMode = editor.isEditing
    ? "drawing"
    : editor.vertexCount >= 3
      ? "complete"
      : "idle";

  return (
    <RegionEditorToolbar
      mode={mode}
      vertexCount={editor.vertexCount}
      onStart={() => editor.load(geometry)}
      onFinish={editor.finish}
      onCancel={editor.cancel}
    />
  );
}
