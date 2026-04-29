import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { ForceGraphProps, GraphNode, GraphLink } from "./types";

const COLOR = d3.scaleOrdinal(d3.schemeTableau10);

export default function ForceGraph({
  nodes: rawNodes,
  links: rawLinks,
  width = 960,
  height = 600,
}: ForceGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current!);
    svg.selectAll("*").remove();

    const nodes: GraphNode[] = rawNodes.map((d) => ({
      ...d,
      x: width / 2 + (Math.random() - 0.5) * width * 0.6,
      y: height / 2 + (Math.random() - 0.5) * height * 0.6,
    }));
    const links: GraphLink[] = rawLinks.map((d) => ({ ...d }));

    // degree map → node radius
    const degree = new Map<string, number>();
    rawLinks.forEach((l) => {
      degree.set(l.source, (degree.get(l.source) ?? 0) + 1);
      degree.set(l.target, (degree.get(l.target) ?? 0) + 1);
    });
    const radius = (id: string) => 4 + Math.sqrt(degree.get(id) ?? 0) * 3;

    // adjacency for highlight
    const adjacency = new Map<string, Set<string>>();
    rawLinks.forEach((l) => {
      if (!adjacency.has(l.source)) adjacency.set(l.source, new Set());
      if (!adjacency.has(l.target)) adjacency.set(l.target, new Set());
      adjacency.get(l.source)!.add(l.target);
      adjacency.get(l.target)!.add(l.source);
    });

    const simulation = d3
      .forceSimulation<GraphNode>(nodes)
      .force(
        "link",
        d3
          .forceLink<GraphNode, GraphLink>(links)
          .id((d) => d.id)
          .distance(60)
          .strength(0.4)
      )
      .force("charge", d3.forceManyBody().strength(-400).distanceMax(400))
      .force("center", d3.forceCenter(width / 2, height / 2).strength(0.08))
      .force("x", d3.forceX(width / 2).strength(0.04))
      .force("y", d3.forceY(height / 2).strength(0.04))
      .force(
        "collision",
        d3.forceCollide<GraphNode>().radius((d) => radius(d.id) + 4)
      )
      .alphaDecay(0.02);

    // zoom + pan
    const g = svg.append("g");
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 8])
      .on("zoom", (event) => g.attr("transform", event.transform));
    svg.call(zoom);

    // links
    const link = g
      .append("g")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.6)
      .selectAll<SVGLineElement, GraphLink>("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 1.5);

    // nodes
    const node = g
      .append("g")
      .selectAll<SVGCircleElement, GraphNode>("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d) => radius(d.id))
      .attr("fill", (d) => COLOR(String(d.group)))
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .call(drag(simulation));

    // labels
    const label = g
      .append("g")
      .attr("pointer-events", "none")
      .selectAll<SVGTextElement, GraphNode>("text")
      .data(nodes)
      .join("text")
      .text((d) => d.name)
      .attr("font-size", 11)
      .attr("dx", (d) => radius(d.id) + 3)
      .attr("dy", "0.35em")
      .attr("fill", "#333");

    // hover highlight
    node
      .on("mouseenter", (_, d) => {
        const neighbours = adjacency.get(d.id) ?? new Set();
        node.attr("opacity", (n) =>
          n.id === d.id || neighbours.has(n.id) ? 1 : 0.15
        );
        link
          .attr("stroke-opacity", (l) => {
            const s = (l.source as GraphNode).id;
            const t = (l.target as GraphNode).id;
            return s === d.id || t === d.id ? 1 : 0.05;
          })
          .attr("stroke", (l) => {
            const s = (l.source as GraphNode).id;
            const t = (l.target as GraphNode).id;
            return s === d.id || t === d.id ? "#555" : "#999";
          });
        label.attr("opacity", (n) =>
          n.id === d.id || neighbours.has(n.id) ? 1 : 0.15
        );
      })
      .on("mouseleave", () => {
        node.attr("opacity", 1);
        link.attr("stroke-opacity", 0.6).attr("stroke", "#999");
        label.attr("opacity", 1);
      });

    // tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as GraphNode).x!)
        .attr("y1", (d) => (d.source as GraphNode).y!)
        .attr("x2", (d) => (d.target as GraphNode).x!)
        .attr("y2", (d) => (d.target as GraphNode).y!);
      node.attr("cx", (d) => d.x!).attr("cy", (d) => d.y!);
      label.attr("x", (d) => d.x!).attr("y", (d) => d.y!);
    });

    return () => {
      simulation.stop();
    };
  }, [rawNodes, rawLinks, width, height]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      style={{ border: "1px solid #ddd", background: "#fafafa" }}
    />
  );
}

function drag(simulation: d3.Simulation<GraphNode, undefined>) {
  return d3
    .drag<SVGCircleElement, GraphNode>()
    .on("start", (event, d) => {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    })
    .on("drag", (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on("end", (event, d) => {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });
}
