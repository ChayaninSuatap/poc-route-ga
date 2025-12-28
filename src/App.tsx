import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";

import { Container, MantineProvider, Tabs } from "@mantine/core";
import { useState } from "react";
import { SchedulingOptimization } from "./components/SchedulingOptimization";
import { ZoneGraphGenerator } from "./components/ZoneGraphGenerator";
import type { ZoneGraphData } from "./types/graph";

function App() {
  const [activeTab, setActiveTab] = useState<string | null>(
    "zone-graph-generation"
  );
  const [zoneGraphs, setZoneGraphs] = useState<ZoneGraphData[]>([]);

  const handleOptimize = (graphs: ZoneGraphData[]) => {
    setZoneGraphs(graphs);
    setActiveTab("scheduling");
  };

  const handleZoneGraphsChange = (graphs: ZoneGraphData[]) => {
    setZoneGraphs(graphs);
  };

  return (
    <MantineProvider>
      <Container size="xl" py="xl">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tabs.List>
            <Tabs.Tab value="zone-graph-generation">
              Zone Graph Generation
            </Tabs.Tab>
            <Tabs.Tab value="scheduling">
              Scheduling Optimization (NSGA-II)
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="zone-graph-generation" pt="xl">
            <ZoneGraphGenerator
              onOptimize={handleOptimize}
              onZoneGraphsChange={handleZoneGraphsChange}
            />
          </Tabs.Panel>

          <Tabs.Panel value="scheduling" pt="xl">
            <SchedulingOptimization zoneGraphs={zoneGraphs} />
          </Tabs.Panel>
        </Tabs>
      </Container>
    </MantineProvider>
  );
}

export default App;
