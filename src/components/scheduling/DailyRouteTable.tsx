import { Paper, ScrollArea, Table, Text, Title } from "@mantine/core";
import { buildDailyRoute } from "../../utils/routePlanning";
import type { ZoneDistanceInfo } from "../../utils/schedulingGA";

interface DailyRouteTableProps {
  day: number;
  zoneId: string;
  shopIds: string[];
  zoneDistanceInfo: ZoneDistanceInfo;
  shopVisitTime: number;
  showPaper?: boolean;
}

export function DailyRouteTable({
  day,
  zoneId,
  shopIds,
  zoneDistanceInfo,
  shopVisitTime,
  showPaper = true,
}: DailyRouteTableProps) {
  const routeResult = buildDailyRoute(shopIds, zoneDistanceInfo, shopVisitTime);

  if (!routeResult) {
    return null;
  }

  const { routes, totalTravelTime, totalVisitTime, totalTime } = routeResult;

  const content = (
    <>
      <Title order={5} mb="md">
        Day {day} - Zone {zoneId} Route
      </Title>

      <Text size="sm" mb="sm" fw={600}>
        Total: {totalTime.toFixed(2)}h (Travel: {totalTravelTime.toFixed(2)}h +
        Visit: {totalVisitTime.toFixed(2)}h)
      </Text>

      <ScrollArea>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Step</Table.Th>
              <Table.Th>Route</Table.Th>
              <Table.Th>Time (h)</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {routes.map((route, idx) => (
              <Table.Tr key={idx}>
                <Table.Td>
                  <Text fw={600}>{idx + 1}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">
                    {route.from.replace("shop-", "")} →{" "}
                    {route.to.replace("shop-", "")}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">
                    {route.totalTime.toFixed(2)}
                    {route.visitTime > 0 && (
                      <Text component="span" c="dimmed">
                        {" "}
                        (+visit {route.visitTime.toFixed(2)}h)
                      </Text>
                    )}
                  </Text>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </ScrollArea>
    </>
  );

  if (showPaper) {
    return (
      <Paper p="md" shadow="sm">
        {content}
      </Paper>
    );
  }

  return content;
}
