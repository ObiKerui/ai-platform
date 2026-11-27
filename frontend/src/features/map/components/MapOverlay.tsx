import type { ReactNode } from "react";

interface MapOverlayProps {
  toolbar: ReactNode;
  children: ReactNode;
}

export function MapOverlay({ toolbar, children }: MapOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col">
      <div className="pointer-events-auto shrink-0">{toolbar}</div>

      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-2">{children}</div>
      </div>
    </div>
  );
}
