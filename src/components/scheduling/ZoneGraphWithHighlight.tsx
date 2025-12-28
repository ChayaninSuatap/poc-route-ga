import { Paper, Stack } from "@mantine/core";
import { GraphCanvas } from "reagraph";
import type { ZoneGraphData } from "../../types/graph";
import { useGraphHighlight } from "../../hooks/useGraphHighlight";
import { DailyRouteTable } from "./DailyRouteTable";

interface ZoneGraphWithHighlightProps {
  zoneIdStr: string;
  selectedDay: number;
  zoneGraph: ZoneGraphData;
  shopsInZone: string[];
  travelingNodeIds: string[];
  shopVisitTime: number;
}

export function ZoneGraphWithHighlight({
  zoneIdStr,
  selectedDay,
  zoneGraph,
  shopsInZone,
  travelingNodeIds,
  shopVisitTime,
}: ZoneGraphWithHighlightProps) {
  const { highlightedNodes, edges } = useGraphHighlight({
    nodes: zoneGraph.nodes,
    edges: zoneGraph.edges,
    highlightedNodeIds: travelingNodeIds,
  });

  return (
    <Stack gap="xs">
      <DailyRouteTable
        day={selectedDay}
        zoneId={zoneIdStr}
        shopIds={shopsInZone}
        zoneDistanceInfo={{
          distanceMatrix: zoneGraph.distanceMatrix,
          nodeIds: zoneGraph.nodeIds,
          edges: zoneGraph.edges,
        }}
        shopVisitTime={shopVisitTime}
        showPaper={true}
      />
      <Paper shadow="sm">
        <div
          style={{
            height: "400px",
            maxHeight: "400px",
            position: "relative",
          }}
        >
          <GraphCanvas
            nodes={highlightedNodes}
            edges={edges}
            layoutType="forceDirected2d"
            labelType="all"
            layoutOverrides={{
              linkDistance: 120,
              nodeStrength: -200,
            }}
          />
        </div>
      </Paper>
    </Stack>
  );
}

