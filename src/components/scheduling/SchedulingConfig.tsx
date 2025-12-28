import {
  Button,
  Checkbox,
  Flex,
  Grid,
  NumberInput,
  Paper,
  Title,
} from "@mantine/core";
import { MonthPickerInput } from "@mantine/dates";

interface SchedulingConfigProps {
  maxDailyTime: number | null;
  shopVisitTime: number | null;
  selectedDate: Date;
  populationSize: number | null;
  generations: number | null;
  mutationRate: number | null;
  isRunning: boolean;
  asyncMode: boolean;
  onMaxDailyTimeChange: (value: number | null) => void;
  onShopVisitTimeChange: (value: number | null) => void;
  onSelectedDateChange: (value: Date) => void;
  onPopulationSizeChange: (value: number | null) => void;
  onGenerationsChange: (value: number | null) => void;
  onMutationRateChange: (value: number | null) => void;
  onAsyncModeChange: (value: boolean) => void;
  onRun: () => void;
}

export function SchedulingConfig({
  maxDailyTime,
  shopVisitTime,
  selectedDate,
  populationSize,
  generations,
  mutationRate,
  isRunning,
  asyncMode,
  onMaxDailyTimeChange,
  onShopVisitTimeChange,
  onSelectedDateChange,
  onPopulationSizeChange,
  onGenerationsChange,
  onMutationRateChange,
  onAsyncModeChange,
  onRun,
}: SchedulingConfigProps) {
  return (
    <Paper p="md" shadow="sm">
      <Title order={4} mb="md">
        Configuration
      </Title>
      <Grid>
        <Grid.Col span={3}>
          <NumberInput
            label="Max Daily Time (hours)"
            value={maxDailyTime || undefined}
            onChange={(value) =>
              onMaxDailyTimeChange(typeof value === "number" ? value : null)
            }
            max={24}
            disabled={isRunning}
          />
        </Grid.Col>
        <Grid.Col span={3}>
          <NumberInput
            label="Shop Visit Time (hours)"
            value={shopVisitTime || undefined}
            onChange={(value) =>
              onShopVisitTimeChange(typeof value === "number" ? value : null)
            }
            min={0.1}
            max={5}
            step={0.25}
            disabled={isRunning}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <MonthPickerInput
            label="Select Month"
            value={selectedDate}
            onChange={(value) => value && onSelectedDateChange(new Date(value))}
            disabled={isRunning}
          />
        </Grid.Col>
        <Grid.Col span={3}>
          <NumberInput
            label="Population Size"
            value={populationSize || undefined}
            onChange={(value) =>
              onPopulationSizeChange(typeof value === "number" ? value : null)
            }
            max={500}
            disabled={isRunning}
          />
        </Grid.Col>
        <Grid.Col span={3}>
          <NumberInput
            label="Generations"
            value={generations || undefined}
            onChange={(value) =>
              onGenerationsChange(typeof value === "number" ? value : null)
            }
            max={500}
            disabled={isRunning}
          />
        </Grid.Col>
        <Grid.Col span={3}>
          <NumberInput
            label="Mutation Rate"
            value={mutationRate || undefined}
            onChange={(value) =>
              onMutationRateChange(typeof value === "number" ? value : null)
            }
            min={0}
            max={1}
            step={0.05}
            disabled={isRunning}
          />
        </Grid.Col>
        <Grid.Col span={3}>
          <Flex align="flex-end" h="100%">
            <Checkbox
              label="Async Mode (Live Updates)"
              checked={asyncMode}
              onChange={(event) =>
                onAsyncModeChange(event.currentTarget.checked)
              }
              disabled={isRunning}
            />
          </Flex>
        </Grid.Col>
        <Grid.Col span={3}>
          <Flex align="flex-end" h="100%">
            <Button onClick={onRun} loading={isRunning} fullWidth size="md">
              {isRunning ? "Running..." : "Run Optimization"}
            </Button>
          </Flex>
        </Grid.Col>
      </Grid>
    </Paper>
  );
}
