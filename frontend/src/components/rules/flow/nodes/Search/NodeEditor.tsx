import { Viewport } from "@/components/containers/Viewport";
import { Input } from "@/components/ui/input";
import { useRegion } from "@/entities/regions";
import { useRuleNode } from "@/features/flow-trace/hooks/useRuleNode";
import CesiumCanvas from "@/features/map/components/CesiumCanvas";
import { CesiumProvider } from "@/features/map/providers/CesiumProvider";
import { MapSettingsProvider } from "@/features/map/stores/useMapSettings";
import * as Cesium from "cesium";
import { FlowNodeDialog } from "../Common/FlowNodeDialog";
import { DialogContent } from "./DialogContent";
import { EditIcon, MoreVerticalIcon } from "lucide-react";

interface EditorProps {
  nodeId: string;
}

export function NodeEditor({ nodeId }: EditorProps) {
  const node = useRuleNode(nodeId);
  const regionId = (node?.data.region_id ?? null) as string | null;
  const { data } = useRegion(regionId ?? "");

  if (!node || !data) return null;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-medium">Action configuration</h3>
        <p className="text-muted-foreground text-sm">
          Configure what happens when this action executes.
        </p>
      </div>

      <div>
        <label className="text-sm font-medium">Label</label>
        <Input
          value={node.data.label}
          onChange={(event) => {
            // Update the node's data here.
          }}
        />
      </div>
      <div className="text-muted-foreground mt-2 text-sm">
        Region: {data.name}
        <MapSettingsProvider>
          <CesiumProvider>
            <Viewport>
              <CesiumCanvas
                sceneMode={Cesium.SceneMode.SCENE2D}
                viewerOptions={{
                  animation: false,
                  timeline: false,
                  geocoder: false,
                  baseLayerPicker: false,
                  fullscreenButton: false,
                  homeButton: false,
                  navigationHelpButton: false,
                  sceneModePicker: false,
                }}
                enableFog={false}
                enableLighting={false}
                enableShadows={false}
              />
            </Viewport>
          </CesiumProvider>
        </MapSettingsProvider>
      </div>
      <FlowNodeDialog
        title={data.name}
        trigger={
          <span className="flex items-center gap-2 font-medium hover:cursor-pointer">
            Edit <EditIcon />
          </span>
        }
        className="min-w-[90vw]"
      >
        <DialogContent />
      </FlowNodeDialog>

      <div className="text-muted-foreground mt-2 text-sm">
        Description: {data.description}
      </div>
    </div>
  );
}
