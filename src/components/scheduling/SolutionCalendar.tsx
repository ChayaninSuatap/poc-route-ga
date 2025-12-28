import { Box, Group, Paper, Title } from "@mantine/core";
import { buildDailyRoute } from "../../utils/routePlanning";
import type {
  Chromosome,
  Shop,
  ZoneDistanceInfo,
} from "../../utils/schedulingGA";

interface SolutionCalendarProps {
  selectedSolution: Chromosome;
  shops: Shop[];
  selectedDate: Date;
  maxDailyTime: number;
  onDayClick?: (day: number | null) => void;
  selectedDay?: number | null;
  zoneDistanceInfo: Map<string, ZoneDistanceInfo>;
  shopVisitTime: number;
  showPaper?: boolean;
}

const getShopColor = (shopId: string) => {
  const colors = [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#FFA07A",
    "#98D8C8",
    "#F7DC6F",
    "#BB8FCE",
    "#85C1E2",
    "#F8B739",
    "#52B788",
    "#E63946",
    "#06FFA5",
    "#A8DADC",
    "#F4A261",
    "#E76F51",
    "#2A9D8F",
    "#E9C46A",
    "#F4A460",
    "#DDA15E",
    "#BC6C25",
    "#577590",
    "#43AA8B",
    "#F3722C",
    "#F8961E",
    "#F9C74F",
    "#90BE6D",
    "#4D908E",
    "#277DA1",
    "#EF476F",
    "#FFD166",
    "#06D6A0",
    "#118AB2",
    "#073B4C",
    "#D62828",
    "#F77F00",
    "#FCBF49",
    "#EAE2B7",
    "#B5179E",
    "#7209B7",
    "#560BAD",
    "#FF5722",
    "#9C27B0",
    "#3F51B5",
    "#00BCD4",
    "#009688",
    "#8BC34A",
    "#FFEB3B",
    "#FF9800",
    "#795548",
    "#607D8B",
    "#E91E63",
    "#673AB7",
    "#2196F3",
    "#03A9F4",
    "#4CAF50",
    "#CDDC39",
    "#FFC107",
    "#FF5252",
    "#C51162",
    "#AA00FF",
    "#2962FF",
    "#00B8D4",
    "#00C853",
    "#FFD740",
    "#FF6E40",
    "#D84315",
    "#4E342E",
    "#37474F",
    "#EF5350",
    "#EC407A",
    "#AB47BC",
    "#7E57C2",
    "#5C6BC0",
    "#42A5F5",
    "#26C6DA",
    "#26A69A",
    "#66BB6A",
    "#9CCC65",
    "#D4E157",
    "#FFEE58",
    "#FFCA28",
    "#FFA726",
    "#FF7043",
    "#8D6E63",
    "#78909C",
    "#FF4081",
    "#E040FB",
    "#7C4DFF",
    "#448AFF",
    "#18FFFF",
    "#64FFDA",
    "#69F0AE",
    "#B2FF59",
    "#EEFF41",
    "#FFFF00",
    "#FFD600",
    "#FFAB00",
    "#FF6D00",
    "#DD2C00",
    "#D50000",
    "#C51162",
    "#AA00FF",
    "#6200EA",
    "#304FFE",
    "#2962FF",
    "#0091EA",
    "#00B8D4",
    "#00BFA5",
    "#00C853",
    "#64DD17",
    "#AEEA00",
    "#FFD600",
    "#FFAB00",
    "#FF6D00",
    "#FF3D00",
    "#BF360C",
    "#3E2723",
    "#263238",
    "#F06292",
    "#BA68C8",
    "#9575CD",
    "#7986CB",
    "#64B5F6",
    "#4DD0E1",
    "#4DB6AC",
    "#81C784",
    "#AED581",
    "#DCE775",
    "#FFF176",
    "#FFD54F",
    "#FFB74D",
    "#FF8A65",
    "#A1887F",
    "#90A4AE",
    "#FF80AB",
    "#EA80FC",
    "#B388FF",
    "#8C9EFF",
    "#80D8FF",
    "#84FFFF",
    "#A7FFEB",
    "#B9F6CA",
    "#CCFF90",
    "#F4FF81",
    "#FFFF8D",
    "#FFE57F",
    "#FFD180",
    "#FF9E80",
    "#BCAAA4",
    "#B0BEC5",
  ];

  const hash = shopId.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);

  return colors[Math.abs(hash) % colors.length];
};

export const getZoneColor = (zone: string) => {
  const colors = [
    "#E63946",
    "#10B981",
    "#3B82F6",
    "#F59E0B",
    "#8B5CF6",
    "#06FFA5",
    "#F43F5E",
    "#14B8A6",
    "#EF4444",
    "#22C55E",
    "#0EA5E9",
    "#FACC15",
    "#D946EF",
    "#EC4899",
    "#6366F1",
    "#84CC16",
    "#F97316",
    "#A855F7",
    "#4361EE",
    "#FF0080",
  ];

  const hash = zone.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);

  return colors[Math.abs(hash) % colors.length];
};

const getLightZoneColor = (zone: string) => {
  const baseColor = getZoneColor(zone);

  const r = parseInt(baseColor.slice(1, 3), 16);
  const g = parseInt(baseColor.slice(3, 5), 16);
  const b = parseInt(baseColor.slice(5, 7), 16);

  const lightR = Math.min(255, r + Math.floor((255 - r) * 0.75));
  const lightG = Math.min(255, g + Math.floor((255 - g) * 0.75));
  const lightB = Math.min(255, b + Math.floor((255 - b) * 0.75));

  return `rgb(${lightR}, ${lightG}, ${lightB})`;
};

const getDayBackground = (zones: string[], isOverLimit: boolean) => {
  if (zones.length === 0) {
    return "#f8f9fa";
  }

  if (zones.length === 1) {
    const bgColor = getLightZoneColor(zones[0]);
    return isOverLimit
      ? `linear-gradient(135deg, ${bgColor} 0%, #ffe0e0 100%)`
      : bgColor;
  }

  const colors = zones.map((zone) => getLightZoneColor(zone)).join(", ");
  const gradient = `linear-gradient(135deg, ${colors})`;

  if (isOverLimit) {
    return `linear-gradient(135deg, ${zones
      .map((zone) => getLightZoneColor(zone))
      .join(", ")}, #ffe0e0)`;
  }

  return gradient;
};

export const getScheduleForSolution = (
  chromosome: Chromosome,
  shops: Shop[]
): Map<number, { shopId: string; zoneId: string }[]> => {
  const schedule: Map<number, { shopId: string; zoneId: string }[]> = new Map();

  for (const partition of chromosome.shopPartitions) {
    const shop = shops.find((s) => s.id === partition.shopId);
    if (!shop) continue;

    for (let i = partition.startIdx; i <= partition.endIdx; i++) {
      const day = chromosome.genes[i];
      if (!schedule.has(day)) {
        schedule.set(day, []);
      }
      schedule.get(day)!.push({
        shopId: shop.id,
        zoneId: shop.zone,
      });
    }
  }

  return schedule;
};

export const getDaysInMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

export const getFirstDayOfMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

export const getDailyTotals = (
  schedule: Map<number, { shopId: string; zoneId: string }[]>,
  zoneDistanceInfo: Map<string, ZoneDistanceInfo>,
  shopVisitTime: number
): Map<number, number> => {
  const dailyTotals: Map<number, number> = new Map();

  schedule.forEach((shopsOnDay, day) => {
    const shopsByZone: Map<string, string[]> = new Map();

    for (const shop of shopsOnDay) {
      if (!shopsByZone.has(shop.zoneId)) {
        shopsByZone.set(shop.zoneId, []);
      }
      shopsByZone.get(shop.zoneId)!.push(shop.shopId);
    }

    let dailyTime = 0;

    for (const [zone, shopIds] of shopsByZone) {
      const zoneInfo = zoneDistanceInfo.get(zone);
      if (!zoneInfo) continue;

      const routeResult = buildDailyRoute(shopIds, zoneInfo, shopVisitTime);
      if (routeResult) {
        dailyTime += routeResult.totalTime;
      }
    }

    dailyTotals.set(day, dailyTime);
  });

  return dailyTotals;
};

export function SolutionCalendar({
  selectedSolution,
  shops,
  selectedDate,
  maxDailyTime,
  onDayClick,
  selectedDay,
  zoneDistanceInfo,
  shopVisitTime,
  showPaper = true,
}: SolutionCalendarProps) {
  const schedule = getScheduleForSolution(selectedSolution, shops);
  const dailyTotals = getDailyTotals(schedule, zoneDistanceInfo, shopVisitTime);
  const daysInMonth = getDaysInMonth(selectedDate);
  const firstDayOfWeek = getFirstDayOfMonth(selectedDate);

  const allZones = Array.from(
    new Set(
      Array.from(schedule.values())
        .flat()
        .map((shop) => shop.zoneId)
    )
  ).sort();

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const calendarDays = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const content = (
    <>
      <Title order={4} mb="md">
        Selected Solution Calendar
      </Title>

      {allZones.length > 0 && (
        <Group mb="md">
          <Box fz={14} fw={600} c="dimmed">
            Zone Color:
          </Box>
          <Group gap="md">
            {allZones.map((zone) => (
              <Group key={zone} gap={8}>
                <Box
                  w={32}
                  h={20}
                  style={{
                    background: getLightZoneColor(zone),
                    borderRadius: 4,
                    border: "1px solid #dee2e6",
                  }}
                />
                <Box fz={14} fw={500}>
                  Zone {zone}
                </Box>
              </Group>
            ))}
          </Group>
        </Group>
      )}

      <Box>
        <Box
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "8px",
            marginBottom: "8px",
          }}
        >
          {weekDays.map((day) => (
            <Box
              key={day}
              fw="bold"
              ta="center"
              p="8px"
              bg="#e9ecef"
              style={{ borderRadius: 4 }}
            >
              {day}
            </Box>
          ))}
        </Box>

        <Box
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "8px",
          }}
        >
          {calendarDays.map((day, idx) => {
            if (day === null) {
              return <Box key={`empty-${idx}`} />;
            }

            const shopsOnDay = schedule.get(day) || [];
            const totalTime = dailyTotals.get(day) || 0;
            const isOverLimit = totalTime > maxDailyTime;
            const zonesOnDay = Array.from(
              new Set(shopsOnDay.map((shop) => shop.zoneId))
            );

            return (
              <Box
                key={day}
                h="100%"
                mih="160px"
                p={8}
                style={{
                  borderRadius: 4,
                  border:
                    selectedDay === day
                      ? "3px solid #228be6"
                      : shopsOnDay.length > 0
                      ? "2px solid #dee2e6"
                      : "1px solid #e9ecef",
                  overflow: "hidden",
                  cursor: shopsOnDay.length > 0 ? "pointer" : "default",
                  background: getDayBackground(zonesOnDay, isOverLimit),
                }}
                onClick={() => {
                  if (shopsOnDay.length > 0 && onDayClick) {
                    onDayClick(selectedDay === day ? null : day);
                  }
                }}
              >
                <Box fw="bold" fz={18} mb={4}>
                  {day}
                </Box>
                {zonesOnDay.length > 0 && (
                  <Group mb={4} gap={0}>
                    {zonesOnDay.map((zone) => (
                      <Box key={zone} fz={12} fw={700} c="dimmed">
                        Zone {zone}
                      </Box>
                    ))}

                    {shopsOnDay.length > 0 && (
                      <Box fz={12} fw={700} c="dimmed">
                        ({totalTime.toFixed(2)}h)
                      </Box>
                    )}
                  </Group>
                )}

                <Box
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    maxHeight: "105px",
                    overflowY: "auto",
                  }}
                >
                  {shopsOnDay.map((shop, idx) => (
                    <Box
                      key={idx}
                      bg={getShopColor(shop.shopId)}
                      c="white"
                      p="4px 8px"
                      fz={13}
                      fw={600}
                      style={{
                        borderRadius: 4,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                      }}
                      title={shop.shopId}
                    >
                      {shop.shopId.replace("shop-", "")}
                    </Box>
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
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
