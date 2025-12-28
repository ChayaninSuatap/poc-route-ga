import Graph from "graphology";
import { useState } from "react";
import type { NodeData, EdgeData, ZoneGraphData } from "../types/graph";

interface InternalZoneGraphData extends ZoneGraphData {
  graph: Graph;
}

const ZONE_COLORS = [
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
];

const WAREHOUSE_COLOR = "#2C3E50";

const getRandomTravelTime = () => {
  const options = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5];
  return options[Math.floor(Math.random() * options.length)];
};

const getRandomShopFrequency = () => {
  const options = [2, 4, 6, 8];
  return options[Math.floor(Math.random() * options.length)];
};

const floydWarshall = (nodeIds: string[], edges: EdgeData[]): number[][] => {
  const n = nodeIds.length;
  const dist: number[][] = Array(n)
    .fill(0)
    .map(() => Array(n).fill(Infinity));

  for (let i = 0; i < n; i++) {
    dist[i][i] = 0;
  }

  const nodeIndexMap = new Map<string, number>();
  nodeIds.forEach((id, idx) => {
    nodeIndexMap.set(id, idx);
  });

  edges.forEach((edge) => {
    const i = nodeIndexMap.get(edge.source);
    const j = nodeIndexMap.get(edge.target);
    if (i !== undefined && j !== undefined) {
      dist[i][j] = edge.travelTime;
      dist[j][i] = edge.travelTime;
    }
  });

  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }

  return dist;
};

export function useZoneGraphGenerator() {
  const [zoneGraphs, setZoneGraphs] = useState<InternalZoneGraphData[]>([]);

  const generateGraphs = (
    zoneCount: number,
    minShops: number = 3,
    maxShops: number = 8
  ): ZoneGraphData[] => {
    const allZoneGraphs: InternalZoneGraphData[] = [];

    for (let zone = 1; zone <= zoneCount; zone++) {
      const graph = new Graph();
      const warehouseId = `warehouse-z${zone}`;
      const zoneColor = ZONE_COLORS[(zone - 1) % ZONE_COLORS.length];

      graph.addNode(warehouseId, {
        type: "warehouse",
        label: `Warehouse Z${zone}`,
      });

      const reagraphNodes: NodeData[] = [
        {
          id: warehouseId,
          label: `Warehouse Z${zone}`,
          fill: WAREHOUSE_COLOR,
        },
      ];

      const reagraphEdges: EdgeData[] = [];
      const addedEdges = new Set<string>();
      const zoneShopIds: string[] = [];

      const addEdge = (shopA: string, shopB: string) => {
        const edgeKey =
          shopA < shopB ? `${shopA}-${shopB}` : `${shopB}-${shopA}`;
        if (!addedEdges.has(edgeKey)) {
          addedEdges.add(edgeKey);
          graph.addEdge(shopA, shopB);
          const travelTime = getRandomTravelTime();
          reagraphEdges.push({
            id: edgeKey,
            source: shopA,
            target: shopB,
            travelTime,
            label: `${travelTime}h`,
          });
        }
      };

      const shopsInZone =
        Math.floor(Math.random() * (maxShops - minShops + 1)) + minShops;

      for (let shop = 1; shop <= shopsInZone; shop++) {
        const shopId = `shop-z${zone}-${shop}`;
        const frequency = getRandomShopFrequency();

        graph.addNode(shopId, {
          type: "shop",
          zone: zone,
          label: `Shop Z${zone}-${shop}`,
          frequency,
        });

        zoneShopIds.push(shopId);

        reagraphNodes.push({
          id: shopId,
          label: `Z${zone}-${shop}`,
          subLabel: `F${frequency}`,
          fill: zoneColor,
          frequency,
        });
      }

      for (let i = 0; i < zoneShopIds.length; i++) {
        const currentShop = zoneShopIds[i];
        const edgeCount = Math.floor(Math.random() * 3) + 1;
        const otherShops = zoneShopIds.filter((_, idx) => idx !== i);

        const shuffled = [...otherShops].sort(() => Math.random() - 0.5);
        const targetCount = Math.min(edgeCount, shuffled.length);

        for (let j = 0; j < targetCount; j++) {
          addEdge(currentShop, shuffled[j]);
        }
      }

      const warehouseConnectionCount = Math.floor(Math.random() * 3) + 1;
      const shuffledShops = [...zoneShopIds].sort(() => Math.random() - 0.5);
      const shopsToConnect = shuffledShops.slice(
        0,
        Math.min(warehouseConnectionCount, zoneShopIds.length)
      );

      shopsToConnect.forEach((shopId) => {
        graph.addEdge(shopId, warehouseId);

        const travelTime = getRandomTravelTime();
        reagraphEdges.push({
          id: `${shopId}-${warehouseId}`,
          source: shopId,
          target: warehouseId,
          travelTime,
          label: `${travelTime}h`,
        });
      });

      const nodeIds = [warehouseId, ...zoneShopIds];
      const distanceMatrix = floydWarshall(nodeIds, reagraphEdges);

      let totalTravelTime = 0;
      for (let i = 0; i < distanceMatrix.length; i++) {
        for (let j = i + 1; j < distanceMatrix.length; j++) {
          if (distanceMatrix[i][j] !== Infinity) {
            totalTravelTime += distanceMatrix[i][j];
          }
        }
      }

      allZoneGraphs.push({
        zoneId: zone,
        graph,
        nodes: reagraphNodes,
        edges: reagraphEdges,
        distanceMatrix,
        nodeIds,
        totalTravelTime,
      });
    }

    setZoneGraphs(allZoneGraphs);
    return allZoneGraphs.map(({ graph, ...rest }) => rest);
  };

  return {
    zoneGraphs,
    generateGraphs,
  };
}
