import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRegionPaginated } from "@/entities/regions";
import { RegionCreator } from "@/features/region-editor/components/RegionCreator";
import { RegionEditor } from "@/features/region-editor/components/RegionEditor";
import type { RegionGeometry } from "@/features/region-editor/types";
import { RegionCanvas } from "@/features/regions/components/RegionCanvas";
import { toRegionGeometry } from "../lib/regionGeometry";
import { PlusIcon, XIcon } from "lucide-react";

type RegionToolMode = "view" | "create" | "edit";

type RegionWorkspaceProps = {
  onCreateRegion: (geometry: RegionGeometry) => Promise<void>;
  onUpdateRegion: (regionId: string, geometry: RegionGeometry) => Promise<void>;
};

export function RegionWorkspace({
  onCreateRegion,
  onUpdateRegion,
}: RegionWorkspaceProps) {
  const [mode, setMode] = useState<RegionToolMode>("view");
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const { data, isLoading } = useRegionPaginated({
    skip: 0,
    limit: 100,
  });

  const regions = data?.items ?? [];
  const selectedRegion =
    regions.find((region) => region.id === selectedRegionId) ?? null;

  const resetTool = () => {
    setResetKey((key) => key + 1);
  };

  const startCreating = () => {
    setSelectedRegionId(null);
    resetTool();
    setMode("create");
  };

  const startEditing = (regionId: string) => {
    setSelectedRegionId(regionId);
    setMode("edit");
  };

  const cancelOperation = () => {
    resetTool();
    setMode("view");
  };

  const handleCreateComplete = async (geometry: RegionGeometry) => {
    await onCreateRegion(geometry);
    resetTool();
    setMode("view");
  };

  const handleEditComplete = async (geometry: RegionGeometry) => {
    if (!selectedRegionId) return;

    await onUpdateRegion(selectedRegionId, geometry);
    resetTool();
    setMode("view");
  };

  if (isLoading) return null;

  return (
    <div className="h-full w-full border border-red-600">
      <RegionCanvas />

      {mode === "create" && (
        <RegionCreator onComplete={handleCreateComplete} resetKey={resetKey} />
      )}

      {mode === "edit" && selectedRegion && (
        <RegionEditor
          key={selectedRegion.id}
          geometry={toRegionGeometry(selectedRegion)}
          onComplete={handleEditComplete}
          resetKey={resetKey}
        />
      )}

      <div className="h-full">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={"outline"}
            onClick={startCreating}
            disabled={mode === "create"}
          >
            <PlusIcon /> Create region
          </Button>

          {mode !== "view" && (
            <Button variant="outline" onClick={cancelOperation}>
              <XIcon /> Cancel
            </Button>
          )}
        </div>

        {selectedRegion && mode === "view" && (
          <Card className="rounded-sm">
            <CardContent className="flex flex-col gap-2 p-3">
              <span className="font-medium">{selectedRegion.name}</span>
              <Button size="sm" onClick={() => startEditing(selectedRegion.id)}>
                Edit region
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-col gap-2">
          {regions.map((region) => (
            <Card
              key={region.id}
              className={
                selectedRegionId === region.id
                  ? "border-primary rounded-sm"
                  : "rounded-sm"
              }
            >
              <CardContent className="flex items-center justify-between gap-2 p-3">
                <button
                  type="button"
                  className="min-w-0 flex-1 truncate text-left"
                  onClick={() => {
                    setSelectedRegionId(region.id);
                    setMode("view");
                  }}
                >
                  {region.name}
                </button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startEditing(region.id)}
                >
                  Edit
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
