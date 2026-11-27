// import { useEffect, useRef } from "react";
// import { useCesium } from "../hooks/useCesium";
// import * as Cesium from "cesium";

// Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN;

// export default function CesiumCanvas() {
//   const containerRef = useRef<HTMLDivElement>(null);

//   const { setViewer } = useCesium();

//   useEffect(() => {
//     const container = containerRef.current;
//     if (!container) return;

//     container.style.width = "100%";
//     container.style.height = "100%";

//     const viewer = new Cesium.Viewer(container, {
//       animation: true,
//       timeline: true,
//       geocoder: true,
//       baseLayerPicker: true,
//       fullscreenButton: true,
//       homeButton: true,
//       sceneModePicker: true,
//       navigationHelpButton: true,
//       requestRenderMode: true,
//       maximumRenderTimeChange: Infinity,
//       selectionIndicator: false,
//       infoBox: false,
//     });

//     viewer.scene.fog.enabled = true;
//     viewer.scene.globe.enableLighting = true;
//     viewer.shadows = true;

//     viewer.camera.setView({
//       destination: Cesium.Cartesian3.fromDegrees(-5, 50, 600000),
//     });

//     viewer.scene.requestRender();

//     setViewer(viewer);

//     return () => {
//       setViewer(null);
//       viewer.destroy();
//     };
//   }, []);

//   return <div ref={containerRef} className="relative h-full w-full" />;
// }

import { useEffect, useRef } from "react";
import * as Cesium from "cesium";
import { useCesium } from "../hooks/useCesium";
Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN;

type CesiumCanvasProps = {
  viewerOptions?: ConstructorParameters<typeof Cesium.Viewer>[1];
  sceneMode?: Cesium.SceneMode;
  initialView?: {
    longitude: number;
    latitude: number;
    height: number;
  };
  enableFog?: boolean;
  enableLighting?: boolean;
  enableShadows?: boolean;
};

const DEFAULT_VIEWER_OPTIONS: ConstructorParameters<typeof Cesium.Viewer>[1] = {
  animation: true,
  timeline: true,
  geocoder: true,
  baseLayerPicker: true,
  fullscreenButton: true,
  homeButton: true,
  sceneModePicker: true,
  navigationHelpButton: true,
  requestRenderMode: true,
  maximumRenderTimeChange: Infinity,
  selectionIndicator: false,
  infoBox: false,
};

export default function CesiumCanvas({
  viewerOptions = {},
  sceneMode = Cesium.SceneMode.SCENE3D,
  initialView = {
    longitude: -5,
    latitude: 50,
    height: 600_000,
  },
  enableFog = true,
  enableLighting = true,
  enableShadows = true,
}: CesiumCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { setViewer } = useCesium();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const viewer = new Cesium.Viewer(container, {
      ...DEFAULT_VIEWER_OPTIONS,
      ...viewerOptions,
      sceneMode,
    });

    viewer.scene.fog.enabled = enableFog;
    viewer.scene.globe.enableLighting = enableLighting;
    viewer.shadows = enableShadows;
    (viewer.cesiumWidget.creditContainer as HTMLElement).style.display = "none";

    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(
        initialView.longitude,
        initialView.latitude,
        initialView.height,
      ),
    });

    viewer.scene.requestRender();
    setViewer(viewer);

    return () => {
      setViewer(null);
      viewer.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} className="relative h-full w-full" />;
}
