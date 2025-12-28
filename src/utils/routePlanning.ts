import type { ZoneDistanceInfo } from "./schedulingGA";

function findShortestPath(
  fromIdx: number,
  toIdx: number,
  nodeIds: string[],
  edges: { source: string; target: string; travelTime: number }[]
): number[] {
  if (fromIdx === toIdx) return [];

  const n = nodeIds.length;
  const adjacencyList = new Map<
    number,
    { neighbor: number; weight: number }[]
  >();

  for (let i = 0; i < n; i++) {
    adjacencyList.set(i, []);
  }

  const nodeIndexMap = new Map<string, number>();
  nodeIds.forEach((id, idx) => {
    nodeIndexMap.set(id, idx);
  });

  for (const edge of edges) {
    const i = nodeIndexMap.get(edge.source);
    const j = nodeIndexMap.get(edge.target);
    if (i !== undefined && j !== undefined) {
      adjacencyList.get(i)!.push({ neighbor: j, weight: edge.travelTime });
      adjacencyList.get(j)!.push({ neighbor: i, weight: edge.travelTime });
    }
  }

  const visited = new Set<number>();
  const distances = new Array(n).fill(Infinity);
  const previous = new Array(n).fill(-1);

  distances[fromIdx] = 0;

  for (let i = 0; i < n; i++) {
    let minDist = Infinity;
    let minIdx = -1;

    for (let j = 0; j < n; j++) {
      if (!visited.has(j) && distances[j] < minDist) {
        minDist = distances[j];
        minIdx = j;
      }
    }

    if (minIdx === -1) break;
    visited.add(minIdx);

    if (minIdx === toIdx) break;

    const neighbors = adjacencyList.get(minIdx) || [];
    for (const { neighbor, weight } of neighbors) {
      if (!visited.has(neighbor)) {
        const newDist = distances[minIdx] + weight;
        if (newDist < distances[neighbor]) {
          distances[neighbor] = newDist;
          previous[neighbor] = minIdx;
        }
      }
    }
  }

  const path: number[] = [];
  let current = toIdx;

  while (current !== -1 && current !== fromIdx) {
    path.unshift(current);
    current = previous[current];
  }

  if (path.length === 0) {
    return [];
  }

  if (current !== fromIdx) {
    return [];
  }

  return path;
}

function solveTSPNearestNeighbor(
  startIdx: number,
  nodeIndices: number[],
  distanceMatrix: number[][]
): number[] {
  if (nodeIndices.length === 0) return [];
  if (nodeIndices.length === 1) return nodeIndices;

  const unvisited = new Set(nodeIndices);
  const route: number[] = [];
  let currentIdx = startIdx;

  while (unvisited.size > 0) {
    let nearest = -1;
    let minDist = Infinity;

    for (const nodeIdx of unvisited) {
      const dist = distanceMatrix[currentIdx][nodeIdx];
      if (dist < minDist) {
        minDist = dist;
        nearest = nodeIdx;
      }
    }

    if (nearest !== -1) {
      route.push(nearest);
      unvisited.delete(nearest);
      currentIdx = nearest;
    } else {
      break;
    }
  }

  return route;
}

export interface RouteSegment {
  from: string;
  to: string;
  travelTime: number;
  visitTime: number;
  totalTime: number;
}

export interface RouteResult {
  routes: RouteSegment[];
  totalTravelTime: number;
  totalVisitTime: number;
  totalTime: number;
  fullPath: number[];
}

export function buildDailyRoute(
  shopIds: string[],
  zoneDistanceInfo: ZoneDistanceInfo,
  shopVisitTime: number
): RouteResult | null {
  const warehouseId = zoneDistanceInfo.nodeIds.find((id) =>
    id.includes("warehouse")
  );

  if (!warehouseId) {
    return null;
  }

  const warehouseIdx = zoneDistanceInfo.nodeIds.indexOf(warehouseId);
  if (warehouseIdx === -1) return null;

  const shopIndices = shopIds
    .map((shopId) => ({
      shopId,
      index: zoneDistanceInfo.nodeIds.indexOf(shopId),
    }))
    .filter((item) => item.index !== -1);

  if (shopIndices.length === 0) return null;

  const shopOnlyIndices = shopIndices.map((s) => s.index);
  const orderedRoute = solveTSPNearestNeighbor(
    warehouseIdx,
    shopOnlyIndices,
    zoneDistanceInfo.distanceMatrix
  );

  const routes: RouteSegment[] = [];
  const fullPath: number[] = [warehouseIdx];

  if (orderedRoute.length > 0) {
    for (const targetIdx of orderedRoute) {
      const currentIdx = fullPath[fullPath.length - 1];
      const pathSegment = findShortestPath(
        currentIdx,
        targetIdx,
        zoneDistanceInfo.nodeIds,
        zoneDistanceInfo.edges
      );
      fullPath.push(...pathSegment);
      if (fullPath[fullPath.length - 1] !== targetIdx) {
        fullPath.push(targetIdx);
      }
    }

    const lastIdx = fullPath[fullPath.length - 1];
    if (lastIdx !== warehouseIdx) {
      const pathToWarehouse = findShortestPath(
        lastIdx,
        warehouseIdx,
        zoneDistanceInfo.nodeIds,
        zoneDistanceInfo.edges
      );
      fullPath.push(...pathToWarehouse);
      if (fullPath[fullPath.length - 1] !== warehouseIdx) {
        fullPath.push(warehouseIdx);
      }
    }
  }

  const shopIdSet = new Set(shopIds);
  const visitedShops = new Set<string>();

  for (let i = 0; i < fullPath.length - 1; i++) {
    const fromIdx = fullPath[i];
    const toIdx = fullPath[i + 1];
    const fromId = zoneDistanceInfo.nodeIds[fromIdx];
    const toId = zoneDistanceInfo.nodeIds[toIdx];

    const travelTime = zoneDistanceInfo.distanceMatrix[fromIdx][toIdx];
    const isVisitingShop = shopIdSet.has(toId) && !toId.includes("warehouse");
    const isFirstVisit = isVisitingShop && !visitedShops.has(toId);
    const visitTime = isFirstVisit ? shopVisitTime : 0;

    if (isFirstVisit) {
      visitedShops.add(toId);
    }

    routes.push({
      from: fromId,
      to: toId,
      travelTime: travelTime,
      visitTime: visitTime,
      totalTime: travelTime + visitTime,
    });
  }

  const totalTravelTime = routes.reduce((sum, r) => sum + r.travelTime, 0);
  const totalVisitTime = shopIndices.length * shopVisitTime;
  const totalTime = totalTravelTime + totalVisitTime;

  return {
    routes,
    totalTravelTime,
    totalVisitTime,
    totalTime,
    fullPath,
  };
}
