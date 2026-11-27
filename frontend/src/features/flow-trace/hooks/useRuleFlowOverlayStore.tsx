import { createScopedImmerStore } from "@/lib/createScopedStore";

export interface RuleFlowOverlayState {
  selectedNodeId: string | null;

  openNode: (nodeId: string) => void;
  toggleNode: (nodeId: string) => void;
  close: () => void;
}

export const {
  Provider: RuleFlowOverlayProvider,
  useScopedStore: useRuleFlowOverlayStore,
} = createScopedImmerStore<RuleFlowOverlayState>((set) => ({
  selectedNodeId: null,

  openNode: (nodeId) =>
    set((state) => {
      state.selectedNodeId = nodeId;
    }),

  toggleNode: (nodeId) =>
    set((state) => {
      state.selectedNodeId = state.selectedNodeId === nodeId ? null : nodeId;
    }),

  close: () =>
    set((state) => {
      state.selectedNodeId = null;
    }),
}));
