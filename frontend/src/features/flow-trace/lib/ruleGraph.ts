import type { Edge } from "@xyflow/react";

/**
 * Returns every ancestor of a node, starting with its nearest
 * upstream nodes and working backwards through incoming edges.
 *
 * Handles branching graphs and prevents infinite loops if a cycle
 * exists in the graph.
 */
export function getUpstreamNodeIds(edges: Edge[], nodeId: string): string[] {
  const visited = new Set<string>();
  const queue = [nodeId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;

    for (const edge of edges) {
      if (edge.target !== currentId) continue;

      const sourceId = edge.source;

      if (visited.has(sourceId) || sourceId === nodeId) {
        continue;
      }

      visited.add(sourceId);
      queue.push(sourceId);
    }
  }

  return [...visited];
}
