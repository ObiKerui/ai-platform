import { Viewport } from "@/components/containers/Viewport";
import { RuleFlow } from "@/components/rules/flow/RuleFlow";
import { useRule } from "@/entities/rules";
import { RuleFlowInspector } from "@/features/flow-trace/components/RuleFlowInspector";
import { RuleFlowOverlayProvider } from "@/features/flow-trace/hooks/useRuleFlowOverlayStore";
import { createFileRoute } from "@tanstack/react-router";
import { ReactFlowProvider } from "@xyflow/react";

export const Route = createFileRoute("/rules/$externalId")({
  component: RuleDetailPage,
});

function RuleDetailPage() {
  const { externalId } = Route.useParams();
  const { data, isLoading, isError } = useRule(externalId);

  if (isLoading) {
    return <div>Loading rule...</div>;
  }

  if (isError) {
    return <div>Failed to load rule.</div>;
  }

  if (!data) {
    return <div>Rule not found.</div>;
  }

  return (
    <RuleFlowOverlayProvider>
      <ReactFlowProvider>
        <Viewport>
          <RuleFlow definition={data.definition} flowId={externalId} />
          <RuleFlowInspector />
        </Viewport>
      </ReactFlowProvider>
    </RuleFlowOverlayProvider>
  );
}
