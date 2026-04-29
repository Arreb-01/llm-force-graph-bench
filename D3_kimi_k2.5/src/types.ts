export interface NodeData {
  id: string;
  name: string;
  group: number;
  degree?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface LinkData {
  source: string | NodeData;
  target: string | NodeData;
}

export interface ForceGraphProps {
  nodes: NodeData[];
  links: LinkData[];
  width?: number;
  height?: number;
}
