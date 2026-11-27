import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ViewportProps {
  children: ReactNode;
  className?: string;
}

export function Viewport({ children, className }: ViewportProps) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {children}
    </div>
  );
}
