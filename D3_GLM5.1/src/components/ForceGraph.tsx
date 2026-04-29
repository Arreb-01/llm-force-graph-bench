import { useEffect, useRef, useCallback } from "react";
import * as d3 from "d3";

export interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  group: number;
}

export interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

interface ForceGraphProps {
  nodes: { id: string; name: string; group: number }[];
  links: { source: string; target: string }[];
  width?: number;
  height?: number;
}

const GROUP_COLORS = [
  "#4e79a7",
  "#f28e2b",
  "#e15759",
  "#76b7b2",
  "#59a14f",
  "#edc948",
  "#b07aa1",
  "#ff9da7",
  "#9c755f",
  "#bab0ac",
];

const MIN_RADIUS = 6;
const RADIUS_SCALE = 2.5;

function getGroupColor(group: number): string {
  return GROUP_COLORS[group % GROUP_COLORS.length];
}

export default function ForceGraph({
  nodes: rawNodes,
  links: rawLinks,
  width = 960,
  height = 600,
}: ForceGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphLink> | null>(
    null
  );

  const render = useCallback(() => {
    const svg = d3.select(svgRef.current!);
    svg.selectAll("*").remove();

    // Compute degree for each node
    const degreeMap = new Map<string, number>();
    rawNodes.forEach((n) => degreeMap.set(n.id, 0));
    rawLinks.forEach(({ source, target }) => {
      degreeMap.set(source, (degreeMap.get(source) ?? 0) + 1);
      degreeMap.set(target, (degreeMap.get(target) ?? 0) + 1);
    });

    const nodes: GraphNode[] = rawNodes.map((n) => ({
      ...n,
      radius: MIN_RADIUS + (degreeMap.get(n.id) ?? 0) * RADIUS_SCALE,
    }));
    const links: GraphLink[] = rawLinks.map((l) => ({ ...l }));

    // ---- SVG structure ----
    const g = svg.append("g").attr("class", "graph-container");

    // Arrow markers per group
    const defs = g.append("defs");
    const uniqueGroups = [...new Set(nodes.map((n) => n.group))];
    uniqueGroups.forEach((group) => {
      defs
        .append("marker")
        .attr("id", `arrow-${group}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 20)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("fill", getGroupColor(group))
        .attr("d", "M0,-5L10,0L0,5");
    });

    // Links
    const linkSel = g
      .append("g")
      .attr("class", "links")
      .selectAll<SVGLineElement, GraphLink>("line")
      .data(links)
      .join("line")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 1.5);

    // Nodes
    const nodeSel = g
      .append("g")
      .attr("class", "nodes")
      .selectAll<SVGCircleElement, GraphNode>("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d) => (d as any).radius ?? MIN_RADIUS)
      .attr("fill", (d) => getGroupColor(d.group))
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .style("cursor", "grab");

    // Labels
    const labelSel = g
      .append("g")
      .attr("class", "labels")
      .selectAll<SVGTextElement, GraphNode>("text")
      .data(nodes)
      .join("text")
      .text((d) => d.name)
      .attr("font-size", 11)
      .attr("dx", (d) => ((d as any).radius ?? MIN_RADIUS) + 4)
      .attr("dy", 4)
      .attr("fill", "#333")
      .style("pointer-events", "none")
      .style("user-select", "none");

    // ---- Zoom / Pan ----
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 5])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    svg.call(zoom);

    // ---- Hover highlight ----
    const adjacency = new Map<string, Set<string>>();
    nodes.forEach((n) => adjacency.set(n.id, new Set()));
    links.forEach((l) => {
      const s = typeof l.source === "string" ? l.source : (l.source as GraphNode).id;
      const t = typeof l.target === "string" ? l.target : (l.target as GraphNode).id;
      adjacency.get(s)?.add(t);
      adjacency.get(t)?.add(s);
    });

    function highlight(hoveredId: string | null) {
      if (hoveredId === null) {
        linkSel.attr("stroke-opacity", 0.6).attr("stroke", "#999");
        nodeSel.attr("opacity", 1);
        labelSel.attr("opacity", 1);
        return;
      }
      const neighbors = adjacency.get(hoveredId) ?? new Set();
      neighbors.add(hoveredId);

      linkSel.attr("stroke-opacity", (d) => {
        const s = typeof d.source === "string" ? d.source : (d.source as GraphNode).id;
        const t = typeof d.target === "string" ? d.target : (d.target as GraphNode).id;
        return s === hoveredId || t === hoveredId ? 0.9 : 0.05;
      });
      linkSel.attr("stroke", (d) => {
        const s = typeof d.source === "string" ? d.source : (d.source as GraphNode).id;
        const t = typeof d.target === "string" ? d.target : (d.target as GraphNode).id;
        if (s === hoveredId || t === hoveredId) {
          const targetNode = nodes.find((n) => n.id === t) ?? nodes.find((n) => n.id === s);
          return targetNode ? getGroupColor(targetNode.group) : "#999";
        }
        return "#999";
      });

      nodeSel.attr("opacity", (d) => (neighbors.has(d.id) ? 1 : 0.1));
      labelSel.attr("opacity", (d) => (neighbors.has(d.id) ? 1 : 0.1));
    }

    nodeSel
      .on("mouseenter", (_event, d) => highlight(d.id))
      .on("mouseleave", () => highlight(null));

    // ---- Force simulation ----
    const simulation = d3
      .forceSimulation<GraphNode>(nodes)
      .force(
        "link",
        d3
          .forceLink<GraphNode, GraphLink>(links)
          .id((d) => d.id)
          .distance(80)
      )
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide<GraphNode>().radius((d) => (d as any).radius + 2))
      .on("tick", () => {
        linkSel
          .attr("x1", (d) => (d.source as GraphNode).x!)
          .attr("y1", (d) => (d.source as GraphNode).y!)
          .attr("x2", (d) => (d.target as GraphNode).x!)
          .attr("y2", (d) => (d.target as GraphNode).y!);

        nodeSel
          .attr("cx", (d) => d.x!)
          .attr("cy", (d) => d.y!);

        labelSel
          .attr("x", (d) => d.x!)
          .attr("y", (d) => d.y!);
      });

    simulationRef.current = simulation;

    // ---- Drag ----
    const drag = d3
      .drag<SVGCircleElement, GraphNode>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
        d3.select(event.sourceEvent.target as SVGCircleElement)
          .style("cursor", "grabbing");
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
        d3.select(event.sourceEvent.target as SVGCircleElement)
          .style("cursor", "grab");
      });

    nodeSel.call(drag);
  }, [rawNodes, rawLinks, width, height]);

  useEffect(() => {
    render();
    return () => {
      simulationRef.current?.stop();
    };
  }, [render]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      style={{
        border: "1px solid #ddd",
        borderRadius: 8,
        background: "#fafafa",
        display: "block",
      }}
    />
  );
}
