export interface NodeData {
  id: string;
  label: string;
  subLabel?: string;
  fill?: string;
  frequency?: number;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  travelTime: number;
  label?: string;
}

export interface ZoneGraphData {
  zoneId: number;
  nodes: NodeData[];
  edges: EdgeData[];
  distanceMatrix: number[][];
  nodeIds: string[];
  totalTravelTime: number;
}

