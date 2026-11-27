import { WindLayer } from "@/features/wind/components/WindLayer";
import { useMapSettingsStore } from "@/features/map/stores/useMapSettings";
import { useEffect, useState } from "react";

function DeferredWindLayer() {
  const [readyToMount, setReadyToMount] = useState(false);

  useEffect(() => {
    let secondFrameId = 0;

    const firstFrameId = requestAnimationFrame(() => {
      secondFrameId = requestAnimationFrame(() => setReadyToMount(true));
    });

    return () => {
      cancelAnimationFrame(firstFrameId);
      cancelAnimationFrame(secondFrameId);
    };
  }, []);

  return readyToMount ? <WindLayer /> : null;
}

export function WindCanvas() {
  const windEnabled = useMapSettingsStore((state) => state.windEnabled);

  return windEnabled ? <DeferredWindLayer /> : null;
}
