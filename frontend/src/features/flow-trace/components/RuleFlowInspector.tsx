import { SlideInContainer } from "@/components/containers/SlideInContainer";
import { useRuleFlowOverlayStore } from "../hooks/useRuleFlowOverlayStore";
import { RuleFlowOverlay } from "./RuleFlowOverlay";
import { Button } from "@/components/ui/button";
import { useReactFlow } from "@xyflow/react";
import { nodeEditorRegistry } from "../lib/nodeEditorRegistry";
import type { RuleNode } from "@/entities/rules";

export function RuleFlowInspector() {
  const selectedNodeId = useRuleFlowOverlayStore(
    (state) => state.selectedNodeId,
  );

  const close = useRuleFlowOverlayStore((state) => state.close);

  const { getNode } = useReactFlow<RuleNode>();

  const selectedNode = selectedNodeId ? getNode(selectedNodeId) : undefined;

  const Editor = selectedNode
    ? nodeEditorRegistry[selectedNode.type]
    : undefined;

  return (
    <RuleFlowOverlay>
      <SlideInContainer
        side="right"
        open={selectedNodeId !== null}
        className="w-180 max-w-full"
      >
        <div className="bg-background h-full overflow-y-auto border border-t-0 p-4 shadow-xl">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-semibold">
              {selectedNode
                ? `Edit ${selectedNode.data.label}`
                : "Node inspector"}
            </h2>

            <Button variant="ghost" size="sm" onClick={close}>
              Close
            </Button>
          </div>

          {selectedNode && Editor ? (
            <Editor key={selectedNode.id} nodeId={selectedNode.id} />
          ) : selectedNode ? (
            <p className="text-muted-foreground text-sm">
              No editor is available for this node type.
            </p>
          ) : null}
        </div>
      </SlideInContainer>
    </RuleFlowOverlay>
  );
}
