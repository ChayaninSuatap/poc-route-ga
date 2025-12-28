import {
  Grid,
  Modal,
  Paper,
  Progress,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useState } from "react";
import type { ZoneGraphData } from "../types/graph";
import {
  runNSGA2,
  runNSGA2Async,
  type Chromosome,
  type GAConfig,
  type Shop,
} from "../utils/schedulingGA";
import {
  OptimizationProgress,
  type ParetoHistory,
} from "./scheduling/OptimizationProgress";
import { ParetoFrontGrid } from "./scheduling/ParetoFrontGrid";
import { SchedulingConfig } from "./scheduling/SchedulingConfig";
import {
  SolutionCalendar,
  getScheduleForSolution,
} from "./scheduling/SolutionCalendar";
import { ZoneGraphWithHighlight } from "./scheduling/ZoneGraphWithHighlight";

interface SchedulingOptimizationProps {
  zoneGraphs: ZoneGraphData[];
}

export function SchedulingOptimization({
  zoneGraphs,
}: SchedulingOptimizationProps) {
  const [maxDailyTime, setMaxDailyTime] = useState<number | null>(8);
  const [shopVisitTime, setShopVisitTime] = useState<number | null>(0.25);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [populationSize, setPopulationSize] = useState<number | null>(100);
  const [generations, setGenerations] = useState<number | null>(1000);
  const [mutationRate, setMutationRate] = useState<number | null>(0.1);
  const [asyncMode, setAsyncMode] = useState<boolean>(false);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [paretoFront, setParetoFront] = useState<Chromosome[]>([]);
  const [history, setHistory] = useState<ParetoHistory[]>([]);
  const [currentGeneration, setCurrentGeneration] = useState<number>(0);
  const [selectedSolution, setSelectedSolution] = useState<Chromosome | null>(
    null
  );
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [modalOpened, setModalOpened] = useState<boolean>(false);

  const shops: Shop[] = zoneGraphs.flatMap((zone) => {
    const warehouseIdx = zone.nodeIds.findIndex((id) =>
      id.includes("warehouse")
    );

    return zone.nodes
      .filter((node) => !node.id.includes("warehouse"))
      .map((node) => {
        const nodeIdx = zone.nodeIds.indexOf(node.id);
        const travelTime =
          warehouseIdx !== -1 && nodeIdx !== -1
            ? zone.distanceMatrix[warehouseIdx][nodeIdx] * 2
            : 2;

        const zoneId = zone.zoneId.toString();

        return {
          id: node.id,
          frequency: node.frequency || 4,
          travelTime: travelTime,
          zone: zoneId,
        };
      });
  });

  const handleRun = async () => {
    if (shops.length === 0) {
      alert("No shops available. Please generate zone graphs first.");
      return;
    }

    if (
      !maxDailyTime ||
      maxDailyTime < 1 ||
      !shopVisitTime ||
      shopVisitTime < 0.1 ||
      !populationSize ||
      populationSize < 10 ||
      !generations ||
      generations < 10 ||
      !mutationRate ||
      mutationRate < 0
    ) {
      alert("Please fill in all configuration fields with valid values.");
      return;
    }

    setIsRunning(true);
    setHistory([]);
    setParetoFront([]);
    setCurrentGeneration(0);
    setSelectedSolution(null);

    const config: GAConfig = {
      populationSize,
      generations,
      mutationRate,
      maxDailyTime,
      shopVisitTime,
      selectedMonth: {
        year: selectedDate.getFullYear(),
        month: selectedDate.getMonth() + 1,
      },
    };

    const zoneDistanceInfo = new Map(
      zoneGraphs.map((zone) => [
        zone.zoneId.toString(),
        {
          distanceMatrix: zone.distanceMatrix,
          nodeIds: zone.nodeIds,
          edges: zone.edges,
        },
      ])
    );

    const newHistory: ParetoHistory[] = [];

    if (asyncMode) {
      const result = await runNSGA2Async(
        shops,
        config,
        zoneDistanceInfo,
        (generation, front) => {
          setCurrentGeneration(generation);
          setParetoFront([...front]);
          newHistory.push({
            generation,
            paretoFront: front.map((c) => ({ ...c })),
          });
          setHistory([...newHistory]);
        },
        10
      );

      setHistory(newHistory);
      setParetoFront(result);
      setSelectedDay(null);
      setIsRunning(false);

      const someNoViolations = result.some(
        (solution) =>
          solution.fitness?.timeViolation === 0 &&
          solution.fitness?.zoneViolation === 0
      );

      if (!someNoViolations && result.length > 0) {
        alert("Impossible to optimize please adjust the dataset");
      }
    } else {
      setTimeout(() => {
        const result = runNSGA2(
          shops,
          config,
          zoneDistanceInfo,
          (generation, front) => {
            newHistory.push({
              generation,
              paretoFront: front.map((c) => ({ ...c })),
            });
          }
        );

        setHistory(newHistory);
        setParetoFront(result);
        setSelectedDay(null);
        setIsRunning(false);

        const someNoViolations = result.some(
          (solution) =>
            solution.fitness?.timeViolation === 0 &&
            solution.fitness?.zoneViolation === 0
        );

        if (!someNoViolations && result.length > 0) {
          alert("Impossible to optimize please adjust the dataset");
        }
      }, 100);
    }
  };

  const handleSolutionClick = (solution: Chromosome) => {
    setSelectedSolution(solution);
    setSelectedDay(null);
    setModalOpened(true);
  };

  const zoneDistanceInfo = new Map(
    zoneGraphs.map((zone) => [
      zone.zoneId.toString(),
      {
        distanceMatrix: zone.distanceMatrix,
        nodeIds: zone.nodeIds,
        edges: zone.edges,
      },
    ])
  );

  const zonesOnSelectedDay: string[] =
    selectedSolution && selectedDay !== null
      ? (() => {
          const schedule = getScheduleForSolution(selectedSolution, shops);
          const shopsOnDay = schedule.get(selectedDay) || [];
          return Array.from(new Set(shopsOnDay.map((shop) => shop.zoneId)));
        })()
      : [];

  const travelingNodesByZone = new Map<string, string[]>();
  if (selectedSolution && selectedDay !== null) {
    const schedule = getScheduleForSolution(selectedSolution, shops);
    const shopsOnDay = schedule.get(selectedDay) || [];

    for (const { shopId, zoneId } of shopsOnDay) {
      if (!travelingNodesByZone.has(zoneId)) {
        travelingNodesByZone.set(zoneId, []);
      }
      travelingNodesByZone.get(zoneId)!.push(shopId);
    }

    for (const [zoneId, shopIds] of travelingNodesByZone) {
      const zoneGraph = zoneGraphs.find(
        (zg) => zg.zoneId.toString() === zoneId
      );
      if (zoneGraph) {
        const warehouseId = zoneGraph.nodeIds.find((id) =>
          id.includes("warehouse")
        );
        if (warehouseId) {
          shopIds.push(warehouseId);
        }
      }
    }
  }

  return (
    <Stack gap="md">
      <Title order={2}>Scheduling Optimization (NSGA-II)</Title>

      <SchedulingConfig
        maxDailyTime={maxDailyTime}
        shopVisitTime={shopVisitTime}
        selectedDate={selectedDate}
        populationSize={populationSize}
        generations={generations}
        mutationRate={mutationRate}
        isRunning={isRunning}
        asyncMode={asyncMode}
        onMaxDailyTimeChange={setMaxDailyTime}
        onShopVisitTimeChange={setShopVisitTime}
        onSelectedDateChange={setSelectedDate}
        onPopulationSizeChange={setPopulationSize}
        onGenerationsChange={setGenerations}
        onMutationRateChange={setMutationRate}
        onAsyncModeChange={setAsyncMode}
        onRun={handleRun}
      />

      {isRunning && asyncMode && generations && (
        <Paper p="md" shadow="sm">
          <Stack gap="xs">
            <Text size="sm" fw={500}>
              Optimizing... Generation {currentGeneration} of {generations}
            </Text>
            <Progress
              value={(currentGeneration / generations) * 100}
              size="lg"
              animated
            />
          </Stack>
        </Paper>
      )}

      <OptimizationProgress history={history} />

      <ParetoFrontGrid
        paretoFront={paretoFront}
        selectedSolution={selectedSolution}
        onSelectSolution={handleSolutionClick}
      />

      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        size="98%"
        padding="xs"
        fullScreen
      >
        {selectedSolution && maxDailyTime && shopVisitTime && (
          <Grid gutter="xs">
            <Grid.Col span={7}>
              <SolutionCalendar
                selectedSolution={selectedSolution}
                shops={shops}
                selectedDate={selectedDate}
                maxDailyTime={maxDailyTime}
                onDayClick={setSelectedDay}
                selectedDay={selectedDay}
                zoneDistanceInfo={zoneDistanceInfo}
                shopVisitTime={shopVisitTime}
                showPaper={false}
              />
            </Grid.Col>
            <Grid.Col span={5}>
              {selectedDay === null ? (
                <Paper p="md" shadow="sm" h="100%">
                  <Stack align="center" justify="center" h="100%">
                    <Title order={4} c="dimmed">
                      Please select a day
                    </Title>
                  </Stack>
                </Paper>
              ) : (
                <Stack gap="md">
                  {zonesOnSelectedDay.length > 0 && shopVisitTime && (
                    <>
                      {zonesOnSelectedDay.map((zoneIdStr) => {
                        const zoneGraph = zoneGraphs.find(
                          (zg) => zg.zoneId.toString() === zoneIdStr
                        );

                        if (!zoneGraph) {
                          return null;
                        }

                        const schedule = getScheduleForSolution(
                          selectedSolution,
                          shops
                        );
                        const shopsOnDay = schedule.get(selectedDay) || [];
                        const shopsInZone = shopsOnDay
                          .filter((s) => s.zoneId === zoneIdStr)
                          .map((s) => s.shopId);

                        return (
                          <ZoneGraphWithHighlight
                            key={zoneIdStr}
                            zoneIdStr={zoneIdStr}
                            selectedDay={selectedDay}
                            zoneGraph={zoneGraph}
                            shopsInZone={shopsInZone}
                            travelingNodeIds={
                              travelingNodesByZone.get(zoneIdStr) || []
                            }
                            shopVisitTime={shopVisitTime}
                          />
                        );
                      })}
                    </>
                  )}
                </Stack>
              )}
            </Grid.Col>
          </Grid>
        )}
      </Modal>
    </Stack>
  );
}
