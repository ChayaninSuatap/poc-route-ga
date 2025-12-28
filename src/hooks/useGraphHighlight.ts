import { useMemo } from "react";
import type { EdgeData, NodeData } from "../types/graph";

interface UseGraphHighlightProps {
  nodes: NodeData[];
  edges: EdgeData[];
  highlightedNodeIds: string[];
}

interface HighlightedNode extends NodeData {
  fill: string;
}

export function useGraphHighlight({
  nodes,
  edges,
  highlightedNodeIds,
}: UseGraphHighlightProps) {
  const highlightedNodes = useMemo(() => {
    const highlightSet = new Set(highlightedNodeIds);

    return nodes.map((node): HighlightedNode => {
      if (highlightSet.has(node.id)) {
        return { ...node, fill: node.fill || "#4ECDC4" };
      } else {
        return { ...node, fill: "#888888" };
      }
    });
  }, [nodes, highlightedNodeIds]);

  return { highlightedNodes, edges };
}
