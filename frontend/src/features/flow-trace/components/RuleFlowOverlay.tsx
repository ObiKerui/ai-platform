import type { ReactNode } from "react";

interface RuleFlowOverlayProps {
  children: ReactNode;
}

export function RuleFlowOverlay({ children }: RuleFlowOverlayProps) {
  return <div className="pointer-events-none absolute inset-0">{children}</div>;
}
