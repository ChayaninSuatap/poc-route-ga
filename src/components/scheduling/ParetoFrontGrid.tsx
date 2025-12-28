import { Button, Paper, ScrollArea, Table, Text, Title } from "@mantine/core";
import type { Chromosome } from "../../utils/schedulingGA";

interface ParetoFrontGridProps {
  paretoFront: Chromosome[];
  selectedSolution: Chromosome | null;
  onSelectSolution: (solution: Chromosome) => void;
}

export function ParetoFrontGrid({
  paretoFront,
  selectedSolution,
  onSelectSolution,
}: ParetoFrontGridProps) {
  const filteredFront = paretoFront.filter(
    (s) =>
      (s.fitness?.timeViolation ?? 0) <= 0 &&
      (s.fitness?.zoneViolation ?? 0) === 0
  );

  if (filteredFront.length === 0) return null;

  const bestWeekdayConsistency = filteredFront.reduce((best, current) =>
    current.fitness!.weekdayConsistency < best.fitness!.weekdayConsistency
      ? current
      : best
  );

  const bestSpacingVariance = filteredFront.reduce((best, current) =>
    current.fitness!.spacingVariance < best.fitness!.spacingVariance
      ? current
      : best
  );

  const bestWorkingDays = filteredFront.reduce((best, current) =>
    current.fitness!.workingDays < best.fitness!.workingDays ? current : best
  );

  const remaining = filteredFront.filter(
    (s) =>
      s !== bestWeekdayConsistency &&
      s !== bestSpacingVariance &&
      s !== bestWorkingDays
  );

  const sortedRemaining = remaining
    .sort((a, b) => {
      const distA =
        a.crowdingDistance === Infinity
          ? Number.MAX_VALUE
          : a.crowdingDistance!;
      const distB =
        b.crowdingDistance === Infinity
          ? Number.MAX_VALUE
          : b.crowdingDistance!;
      return distB - distA;
    })
    .slice(0, 5);

  const displayedSolutions = [
    bestWeekdayConsistency,
    bestSpacingVariance,
    bestWorkingDays,
    ...sortedRemaining,
  ].filter((s, idx, arr) => arr.indexOf(s) === idx);

  const getBestMetric = (solution: Chromosome) => {
    const isBestWeekday = solution === bestWeekdayConsistency;
    const isBestSpacing = solution === bestSpacingVariance;
    const isBestWorkingDays = solution === bestWorkingDays;

    const count = [isBestWeekday, isBestSpacing, isBestWorkingDays].filter(
      Boolean
    ).length;

    if (count === 3) return "all";
    if (count === 2) {
      if (isBestWeekday && isBestSpacing) return "weekday-spacing";
      if (isBestWeekday && isBestWorkingDays) return "weekday-working";
      if (isBestSpacing && isBestWorkingDays) return "spacing-working";
    }
    if (isBestWeekday) return "weekday";
    if (isBestSpacing) return "spacing";
    if (isBestWorkingDays) return "working";
    return null;
  };

  const rows = displayedSolutions.map((solution, idx) => {
    const bestMetric = getBestMetric(solution);
    const isSelected = selectedSolution === solution;

    return (
      <Table.Tr
        key={idx}
        onClick={() => onSelectSolution(solution)}
        style={{
          cursor: "pointer",
          backgroundColor: isSelected ? "#e0f0ff" : "white",
        }}
      >
        <Table.Td>
          <Text fw={700}>Solution #{idx + 1}</Text>
        </Table.Td>
        <Table.Td>
          <Text>
            {solution.fitness!.spacingVariance.toFixed(2)}{" "}
            {(bestMetric === "spacing" ||
              bestMetric === "weekday-spacing" ||
              bestMetric === "spacing-working" ||
              bestMetric === "all") &&
              "👍"}
          </Text>
        </Table.Td>
        <Table.Td>
          <Text>
            {solution.fitness!.weekdayConsistency.toFixed(0)}{" "}
            {(bestMetric === "weekday" ||
              bestMetric === "weekday-spacing" ||
              bestMetric === "weekday-working" ||
              bestMetric === "all") &&
              "👍"}
          </Text>
        </Table.Td>
        <Table.Td>
          <Text>
            {solution.fitness!.workingDays}{" "}
            {(bestMetric === "working" ||
              bestMetric === "weekday-working" ||
              bestMetric === "spacing-working" ||
              bestMetric === "all") &&
              "👍"}
          </Text>
        </Table.Td>
        <Table.Td>
          <Button
            size="xs"
            variant="light"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSolution(solution);
            }}
          >
            See Calendar
          </Button>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <Paper p="md" shadow="sm">
      <Title order={4} mb="xs">
        Pareto Front Solutions{" "}
        <Text component="span" size="sm" c="dimmed">
          (ชุดคำตอบที่ดีที่สุด)
        </Text>
      </Title>

      <Text size="sm" c="dimmed" mb="md">
        <div>
          Spacing Variance = น้อยแปลว่า ระยะห่างของการไป Shop เท่า ๆ
          กันตลอดเดือน
        </div>
        <div>
          Weekday Consistency = น้อยแปลว่า จำนวนวันในสัปดาห์ (จันทร์, อังคาร)
          ของการไป Shop สม่ำเสมอ
        </div>
        <div>Working Days = น้อยแปลว่า จำนวนวันที่ต้องทำงานในเดือนน้อยกว่า</div>
      </Text>

      <ScrollArea>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Solution</Table.Th>
              <Table.Th>Spacing Variance</Table.Th>
              <Table.Th>Weekday Consistency</Table.Th>
              <Table.Th>Working Days</Table.Th>
              <Table.Th>Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </ScrollArea>
    </Paper>
  );
}
