import { Viewport } from "@/components/containers/Viewport";
import { useRegionMutations, useRegionPaginated } from "@/entities/regions";
import CesiumCanvas from "@/features/map/components/CesiumCanvas";
import { CesiumProvider } from "@/features/map/providers/CesiumProvider";
import { MapSettingsProvider } from "@/features/map/stores/useMapSettings";
import { RegionWorkspace } from "@/features/region-editor/components/RegionWorkspace";
import { toRegionCreatePayload } from "@/features/region-editor/lib/toRegionCreatePayload";
import type { RegionGeometry } from "@/features/region-editor/types";
import * as Cesium from "cesium";

export function DialogContent() {
  const { data } = useRegionPaginated({
    skip: 0,
    limit: 100,
  });
  const { create } = useRegionMutations();

  const onComplete = async (region: RegionGeometry) => {
    create.mutate(toRegionCreatePayload(region));
  };

  const onUpdate = async () => {};

  if (!data) return null;

  return (
    <MapSettingsProvider>
      <CesiumProvider>
        <Viewport>
          <div className="relative">
            <CesiumCanvas
              sceneMode={Cesium.SceneMode.SCENE3D}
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
            <div className="absolute top-0 right-0 p-2">
              <RegionWorkspace
                onCreateRegion={onComplete}
                onUpdateRegion={onUpdate}
              />
            </div>
          </div>
        </Viewport>
      </CesiumProvider>
    </MapSettingsProvider>
  );
}
