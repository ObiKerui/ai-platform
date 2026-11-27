import { Input } from "@/components/ui/input";
import { useRuleNode } from "@/features/flow-trace/hooks/useRuleNode";

interface EditorProps {
  nodeId: string;
}

export function NodeEditor({ nodeId }: EditorProps) {
  const node = useRuleNode(nodeId);

  if (!node) return null;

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

      {/* Add action-specific fields here:
          action, event_type, include, etc. */}
    </div>
  );
}
