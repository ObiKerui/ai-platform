import { SlideInContainer } from "@/components/containers/SlideInContainer";
import { Viewport } from "@/components/containers/Viewport";
import { InfrastructureLayer } from "@/features/infrastructure/components/InfrastructureLayer";
import { MapLayersController } from "@/features/map-layers/components/MapLayersController";
import CesiumCanvas from "@/features/map/components/CesiumCanvas";
import { LayersPanel } from "@/features/map/components/LayersPanel";
import { MapOverlay } from "@/features/map/components/MapOverlay";
import {
  MapToolbar,
  type tMapPanel,
} from "@/features/map/components/MapToolbar";
import { CesiumProvider } from "@/features/map/providers/CesiumProvider";
import { MapSettingsProvider } from "@/features/map/stores/useMapSettings";
import { RegionCanvas } from "@/features/regions/components/RegionCanvas";
import { Selection } from "@/features/regions/components/Selection";
import { WindCanvas } from "@/features/wind/components/WindCanvas";
import { createFileRoute } from "@tanstack/react-router";
import { LayersIcon, WaypointsIcon } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/map/")({
  component: RouteComponent,
});

function RouteComponent() {
  const [activePanel, setActivePanel] = useState<tMapPanel | null>(null);

  return (
    <MapSettingsProvider>
      <CesiumProvider>
        <Viewport>
          <CesiumCanvas />
          <InfrastructureLayer />
          <MapLayersController />
          <RegionCanvas />
          <WindCanvas />
          <MapOverlay
            toolbar={
              <MapToolbar
                items={[
                  { id: "layers", label: "", icon: <LayersIcon /> },
                  { id: "planning", label: "", icon: <WaypointsIcon /> },
                  { id: "mission", label: "" },
                  { id: "regions", label: "", icon: <LayersIcon /> },
                ]}
                activeItem={activePanel}
                onItemClick={(id) =>
                  setActivePanel((current) => (current === id ? null : id))
                }
              />
            }
          >
            <SlideInContainer
              side="left"
              open={activePanel === "planning"}
              className="w-[80vw] max-w-6xl"
            >
              <div className="bg-background h-[80vh] w-full overflow-hidden rounded-lg border shadow-lg">
                {/* RuleFlow goes here */}
              </div>
            </SlideInContainer>

            <SlideInContainer
              side="left"
              open={activePanel === "layers"}
              className="w-96"
            >
              <LayersPanel />
            </SlideInContainer>

            <SlideInContainer
              side="right"
              open={activePanel === "mission"}
              className="w-96"
            >
              <div className="bg-background rounded-lg border p-4 shadow-lg">
                Mission controls
              </div>
            </SlideInContainer>

            <SlideInContainer
              side="right"
              open={activePanel === "regions"}
              className="w-96"
            >
              <div className="bg-background/80 pointer-events-auto rounded-lg border p-4 shadow-lg backdrop-blur-sm">
                <h2 className="mb-4 text-lg font-semibold">Regions</h2>
                <Selection />
              </div>
            </SlideInContainer>
          </MapOverlay>
        </Viewport>
      </CesiumProvider>
    </MapSettingsProvider>
  );
}
