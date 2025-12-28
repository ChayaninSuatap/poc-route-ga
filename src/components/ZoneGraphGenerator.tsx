import { Button, Flex, Grid, NumberInput, Paper, Stack } from "@mantine/core";
import { useState } from "react";
import { useZoneGraphGenerator } from "../hooks/useZoneGraphGenerator";
import type { ZoneGraphData } from "../types/graph";
import { ZoneCard } from "./ZoneCard";

interface ZoneGraphGeneratorProps {
  onOptimize: (graphs: ZoneGraphData[]) => void;
  onZoneGraphsChange: (graphs: ZoneGraphData[]) => void;
}

export function ZoneGraphGenerator({
  onOptimize,
  onZoneGraphsChange,
}: ZoneGraphGeneratorProps) {
  const [zoneCount, setZoneCount] = useState<number | null>(2);
  const [minShops, setMinShops] = useState<number | null>(2);
  const [maxShops, setMaxShops] = useState<number | null>(3);
  const { zoneGraphs, generateGraphs } = useZoneGraphGenerator();

  const handleGenerate = () => {
    if (
      !zoneCount ||
      zoneCount < 1 ||
      !minShops ||
      minShops < 1 ||
      !maxShops ||
      maxShops < 1 ||
      minShops > maxShops
    ) {
      return;
    }

    const graphs = generateGraphs(zoneCount, minShops, maxShops);
    onZoneGraphsChange(graphs);
  };

  const handleOptimize = () => {
    onOptimize(zoneGraphs);
  };

  return (
    <Stack gap="md">
      <Paper p="md" shadow="sm">
        <Flex gap="md" align="flex-end">
          <NumberInput
            label="Number of Zones"
            value={zoneCount || undefined}
            onChange={(value) =>
              setZoneCount(typeof value === "number" ? value : null)
            }
            max={10}
            style={{ width: 150 }}
          />
          <NumberInput
            label="Min Shops"
            value={minShops || undefined}
            onChange={(value) =>
              setMinShops(typeof value === "number" ? value : null)
            }
            style={{ width: 120 }}
          />
          <NumberInput
            label="Max Shops"
            value={maxShops || undefined}
            onChange={(value) =>
              setMaxShops(typeof value === "number" ? value : null)
            }
            style={{ width: 120 }}
          />
          <Button onClick={handleGenerate}>Generate Zones</Button>
          {zoneGraphs.length > 0 && (
            <Button onClick={handleOptimize} color="green">
              Optimize Schedule
            </Button>
          )}
        </Flex>
      </Paper>

      {zoneGraphs.length > 0 && (
        <Grid>
          {zoneGraphs.map((zoneData) => (
            <ZoneCard key={zoneData.zoneId} data={zoneData} />
          ))}
        </Grid>
      )}
    </Stack>
  );
}
