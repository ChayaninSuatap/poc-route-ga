import { Grid, Paper, Stack, Text, Title } from "@mantine/core";
import { GraphCanvas } from "reagraph";
import type { ZoneGraphData } from "../types/graph";

interface ZoneCardProps {
  data: ZoneGraphData;
}

export function ZoneCard({ data }: ZoneCardProps) {
  return (
    <Grid.Col span={6}>
      <Paper p="md" shadow="sm">
        <Stack gap="sm">
          <Title order={4}>Zone {data.zoneId}</Title>
          <Text size="sm">
            Nodes: {data.nodes.length} | Edges: {data.edges.length}
          </Text>
          <div style={{ height: "400px", position: "relative" }}>
            <GraphCanvas
              nodes={data.nodes}
              edges={data.edges}
              layoutType="forceDirected2d"
              labelType="all"
              layoutOverrides={{
                linkDistance: 120,
                nodeStrength: -200,
              }}
            />
          </div>
        </Stack>
      </Paper>
    </Grid.Col>
  );
}
