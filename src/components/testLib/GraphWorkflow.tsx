import { Stack } from "@mantine/core";
import Graph from "graphology";
import { useEffect, useState } from "react";
import { DistanceTable } from "./DistanceTable";
import { GraphDisplay } from "./GraphDisplay";

export function GraphWorkflow() {
  const [distanceMatrix, setDistanceMatrix] = useState<number[][]>([]);
  const [nodes, setNodes] = useState<string[]>([]);
  const [graphData, setGraphData] = useState<{ nodes: any[]; edges: any[] }>({
    nodes: [],
    edges: [],
  });

  useEffect(() => {
    const graph = new Graph();
    const numNodes = 6;

    const nodeList: string[] = [];
    for (let i = 0; i < numNodes; i++) {
      const nodeId = `N${i}`;
      graph.addNode(nodeId);
      nodeList.push(nodeId);
    }

    for (let i = 0; i < numNodes; i++) {
      for (let j = i + 1; j < numNodes; j++) {
        if (Math.random() > 0.5) {
          const weight = Math.floor(Math.random() * 10) + 1;
          graph.addEdge(nodeList[i], nodeList[j], { weight });
        }
      }
    }

    const INF = Infinity;
    const dist: number[][] = Array(numNodes)
      .fill(0)
      .map(() => Array(numNodes).fill(INF));

    for (let i = 0; i < numNodes; i++) {
      dist[i][i] = 0;
    }

    graph.forEachEdge((edge, attributes, source, target) => {
      const sourceIdx = nodeList.indexOf(source);
      const targetIdx = nodeList.indexOf(target);
      const weight = attributes.weight || 1;
      dist[sourceIdx][targetIdx] = weight;
      dist[targetIdx][sourceIdx] = weight;
    });

    for (let k = 0; k < numNodes; k++) {
      for (let i = 0; i < numNodes; i++) {
        for (let j = 0; j < numNodes; j++) {
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
          }
        }
      }
    }

    const reagraphNodes = nodeList.map((node) => ({
      id: node,
      label: node,
    }));

    const reagraphEdges: any[] = [];
    graph.forEachEdge((edge, attributes, source, target) => {
      reagraphEdges.push({
        id: `${source}-${target}`,
        source: source,
        target: target,
        label: `${attributes.weight}`,
      });
    });

    setDistanceMatrix(dist);
    setNodes(nodeList);
    setGraphData({ nodes: reagraphNodes, edges: reagraphEdges });
  }, []);

  return (
    <Stack gap="md">
      <DistanceTable nodes={nodes} matrix={distanceMatrix} />
      <GraphDisplay nodes={graphData.nodes} edges={graphData.edges} />
    </Stack>
  );
}
