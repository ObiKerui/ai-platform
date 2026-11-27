import type { ComponentType } from "react";

// import { TriggerNodeEditor } from "../components/editors/TriggerNodeEditor";
// import { NavigateNodeEditor } from "../components/editors/NavigateNodeEditor";
import { NodeEditor as SearchNodeEditor } from "@/components/rules/flow/nodes/Search/NodeEditor";
// import { ConditionNodeEditor } from "../components/editors/ConditionNodeEditor";
import { NodeEditor as ActionNodeEditor } from "@/components/rules/flow/nodes/Action/NodeEditor";

export interface NodeEditorProps {
  nodeId: string;
}

export const nodeEditorRegistry: Record<
  string,
  ComponentType<NodeEditorProps>
> = {
  //   trigger: TriggerNodeEditor,
  //   navigate: NavigateNodeEditor,
  search: SearchNodeEditor,
  //   condition: ConditionNodeEditor,
  action: ActionNodeEditor,
};
