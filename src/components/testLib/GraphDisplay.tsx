import { Text } from "@mantine/core";
import { GraphCanvas } from "reagraph";

interface Props {
  nodes: any[];
  edges: any[];
}

export function GraphDisplay({ nodes, edges }: Props) {
  return (
    <div style={{ marginTop: "40px" }}>
      <Text size="xl" fw={700} mb="md">
        Graph Visualization
      </Text>
      <div
        style={{
          width: "100%",
          height: "600px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          position: "relative",
        }}
      >
        <GraphCanvas nodes={nodes} edges={edges} labelType="all" />
      </div>
    </div>
  );
}

