import { Button } from "@/components/ui/button";

export type RegionEditorMode = "idle" | "drawing" | "complete";

type RegionEditorToolbarProps = {
  mode: RegionEditorMode;
  vertexCount: number;
  onStart: () => void;
  onFinish: () => void;
  onCancel: () => void;
};

export function RegionEditorToolbar({
  mode,
  vertexCount,
  onStart,
  onFinish,
  onCancel,
}: RegionEditorToolbarProps) {
  return (
    <div className="absolute bottom-4 left-4 z-10 flex gap-2">
      {mode === "idle" && <Button onClick={onStart}>New region</Button>}

      {mode === "drawing" && (
        <>
          <Button
            type="button"
            variant={"outline"}
            onClick={onFinish}
            disabled={vertexCount < 3}
          >
            Finish
          </Button>
          <Button type="button" variant={"outline"} onClick={onCancel}>
            Cancel
          </Button>
        </>
      )}

      {mode === "complete" && (
        <Button type="button" variant={"outline"} onClick={onStart}>
          New region
        </Button>
      )}
    </div>
  );
}
