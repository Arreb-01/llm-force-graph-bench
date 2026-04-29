import type { SimulationNodeDatum, SimulationLinkDatum } from "d3";

export interface GraphNode extends SimulationNodeDatum {
  id: string;
  name: string;
  group: number;
}

export interface GraphLink extends SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

export interface ForceGraphProps {
  nodes: { id: string; name: string; group: number }[];
  links: { source: string; target: string }[];
  width?: number;
  height?: number;
}
