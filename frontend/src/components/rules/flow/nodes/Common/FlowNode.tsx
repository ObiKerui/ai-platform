// import type { ReactNode } from "react";
import { Handle, Position } from "@xyflow/react";

// import type { RuleNodeData } from "@/entities/rules";

// import { Handle, Position } from "@xyflow/react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRuleFlowOverlayStore } from "@/features/flow-trace/hooks/useRuleFlowOverlayStore";

interface CommonNodeProps {
  id: string;
  title: string;
  ports: {
    inputs: { id: string }[];
    outputs: { id: string; label?: string }[];
  };
  children: React.ReactNode;
}

export function CommonNode({ id, title, ports, children }: CommonNodeProps) {
  const toggleNode = useRuleFlowOverlayStore((state) => state.toggleNode);

  return (
    <div className="bg-background relative min-w-55 rounded-lg border shadow-sm">
      {ports.inputs.map((port) => (
        <Handle
          key={`input-${port.id}`}
          id={port.id}
          type="target"
          position={Position.Left}
        />
      ))}

      {ports.outputs.map((port) => (
        <Handle
          key={`output-${port.id}`}
          id={port.id}
          type="source"
          position={Position.Right}
        />
      ))}

      <div className="bg-muted flex items-center justify-between rounded-t-lg border-b px-4 py-2">
        <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {title}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-7 hover:cursor-pointer"
          aria-label={`Edit ${title}`}
          title={`Edit ${title}`}
          onClick={() => toggleNode(id)}
        >
          <Pencil className="size-3.5" />
        </Button>
      </div>

      <div className="p-4">{children}</div>
    </div>
  );
}
