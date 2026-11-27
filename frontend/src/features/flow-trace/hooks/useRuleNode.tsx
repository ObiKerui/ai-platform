import { useNodesData } from "@xyflow/react";
import type { RuleNode } from "@/entities/rules";

export function useRuleNode(nodeId: string) {
  return useNodesData<RuleNode>(nodeId);
}
