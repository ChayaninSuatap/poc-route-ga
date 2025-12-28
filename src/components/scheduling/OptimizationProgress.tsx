import { Paper, Text, Title } from "@mantine/core";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Chromosome } from "../../utils/schedulingGA";

interface ParetoHistory {
  generation: number;
  paretoFront: Chromosome[];
}

interface OptimizationProgressProps {
  history: ParetoHistory[];
}

export function OptimizationProgress({ history }: OptimizationProgressProps) {
  if (history.length === 0) return null;

  const chartData = history.map((h) => ({
    generation: h.generation,
    avgTimeViolation:
      h.paretoFront.reduce(
        (sum, c) => sum + (c.fitness?.timeViolation || 0),
        0
      ) / h.paretoFront.length,
    avgSpacingVariance:
      h.paretoFront.reduce(
        (sum, c) => sum + (c.fitness?.spacingVariance || 0),
        0
      ) / h.paretoFront.length,
    avgWeekdayConsistency:
      h.paretoFront.reduce(
        (sum, c) => sum + (c.fitness?.weekdayConsistency || 0),
        0
      ) / h.paretoFront.length,
    avgZoneViolation:
      h.paretoFront.reduce(
        (sum, c) => sum + (c.fitness?.zoneViolation || 0),
        0
      ) / h.paretoFront.length,
    avgWorkingDays:
      h.paretoFront.reduce((sum, c) => sum + (c.fitness?.workingDays || 0), 0) /
      h.paretoFront.length,
  }));

  return (
    <Paper p="md" shadow="sm">
      <Title order={4}>Optimization Progress</Title>
      <Text size="sm" mb="md" c="dimmed">
        (Aim for minimum)
      </Text>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="generation"
            label={{
              value: "Generation",
              position: "insideBottom",
              offset: -5,
            }}
          />
          <YAxis
            label={{
              value: "Fitness (AVG of Pareto Front)",
              angle: -90,
            }}
          />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="avgTimeViolation"
            stroke="#ff6b6b"
            name="Time Violation"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="avgSpacingVariance"
            stroke="#4ecdc4"
            name="Spacing Variance"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="avgWeekdayConsistency"
            stroke="#45b7d1"
            name="Weekday Consistency"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="avgZoneViolation"
            stroke="#f39c12"
            name="Zone Violation"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="avgWorkingDays"
            stroke="#9b59b6"
            name="Working Days"
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
}

export type { ParetoHistory };
