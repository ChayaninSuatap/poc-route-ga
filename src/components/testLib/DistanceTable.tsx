import { Table, Text } from "@mantine/core";

interface Props {
  nodes: string[];
  matrix: number[][];
}

export function DistanceTable({ nodes, matrix }: Props) {
  if (matrix.length === 0) return null;

  return (
    <div style={{ marginBottom: "40px" }}>
      <div>
        <Text size="xl" fw={700}>
          Floyd-Warshall Distance Matrix
        </Text>
        <Text size="sm" c="dimmed">
          Random graph with {nodes.length} nodes - showing shortest path distances
        </Text>
      </div>

      <Table striped highlightOnHover withTableBorder withColumnBorders mt="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th></Table.Th>
            {nodes.map((node) => (
              <Table.Th key={node} style={{ textAlign: "center" }}>
                {node}
              </Table.Th>
            ))}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {matrix.map((row, i) => (
            <Table.Tr key={nodes[i]}>
              <Table.Th>{nodes[i]}</Table.Th>
              {row.map((distance, j) => (
                <Table.Td
                  key={j}
                  style={{
                    textAlign: "center",
                    backgroundColor:
                      distance === Infinity
                        ? "#ffe0e0"
                        : distance === 0
                        ? "#e0e0ff"
                        : "transparent",
                  }}
                >
                  {distance === Infinity ? "∞" : distance}
                </Table.Td>
              ))}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </div>
  );
}

