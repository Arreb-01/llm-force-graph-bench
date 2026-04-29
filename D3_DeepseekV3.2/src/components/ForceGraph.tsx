import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

export interface Node {
  id: string;
  name: string;
  group: number;
}

export interface Link {
  source: string;
  target: string;
}

export interface ForceGraphProps {
  nodes: Node[];
  links: Link[];
  width?: number;
  height?: number;
}

const ForceGraph: React.FC<ForceGraphProps> = ({
  nodes,
  links,
  width = 1200,
  height = 800,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Color scale for groups
  const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Create a group for zoomable content
    const g = svg.append('g');

    // Set up zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Calculate degree for each node
    const nodeDegree: Record<string, number> = {};
    nodes.forEach(node => {
      nodeDegree[node.id] = 0;
    });
    links.forEach(link => {
      nodeDegree[link.source] = (nodeDegree[link.source] || 0) + 1;
      nodeDegree[link.target] = (nodeDegree[link.target] || 0) + 1;
    });

    // Radius scale based on degree
    const maxDegree = Math.max(...Object.values(nodeDegree));
    const radiusScale = d3.scaleSqrt()
      .domain([0, maxDegree])
      .range([5, 20]);

    // Convert links to objects with source and target as nodes
    const linkData = links.map(link => ({
      source: link.source,
      target: link.target,
    }));

    // Create force simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(linkData)
        .id((d: any) => d.id)
        .distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => radiusScale(nodeDegree[d.id]) + 2));

    // Draw links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(linkData)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 2);

    // Draw nodes
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('class', 'node')
      .attr('r', (d) => radiusScale(nodeDegree[d.id]))
      .attr('fill', (d) => colorScale(d.group.toString()))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .call(drag(simulation) as any);

    // Add node labels
    const label = g.append('g')
      .attr('class', 'labels')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .attr('class', 'label')
      .text((d) => d.name)
      .attr('font-size', '10px')
      .attr('dx', 12)
      .attr('dy', 4)
      .attr('fill', '#333');

    // Highlight neighbors on hover
    node.on('mouseover', (event, d) => {
      setSelectedNodeId(d.id);

      // Highlight connected nodes and links
      const connectedNodeIds = new Set<string>();
      const connectedLinkIndexes: number[] = [];

      linkData.forEach((link, i) => {
        if (link.source === d.id || link.target === d.id) {
          connectedLinkIndexes.push(i);
          connectedNodeIds.add(link.source);
          connectedNodeIds.add(link.target);
        }
      });

      // Update link opacity
      link
        .attr('stroke-opacity', (link, i) =>
          connectedLinkIndexes.includes(i) ? 1 : 0.1
        )
        .attr('stroke-width', (link, i) =>
          connectedLinkIndexes.includes(i) ? 3 : 1
        );

      // Update node opacity
      node
        .attr('opacity', (node) =>
          connectedNodeIds.has(node.id) || node.id === d.id ? 1 : 0.1
        );

      label
        .attr('opacity', (node) =>
          connectedNodeIds.has(node.id) || node.id === d.id ? 1 : 0.1
        );
    });

    // Reset on mouseout
    node.on('mouseout', () => {
      setSelectedNodeId(null);
      link
        .attr('stroke-opacity', 0.6)
        .attr('stroke-width', 2);

      node.attr('opacity', 1);
      label.attr('opacity', 1);
    });

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('cx', (d: any) => d.x)
        .attr('cy', (d: any) => d.y);

      label
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => d.y);
    });

    // Drag behavior
    function drag(simulation: d3.Simulation<any, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }

      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }

      return d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended);
    }

    // Cleanup on unmount
    return () => {
      simulation.stop();
    };
  }, [nodes, links, width, height]);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9',
        }}
      />
      {selectedNodeId && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '8px 12px',
          borderRadius: '4px',
          fontSize: '14px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        }}>
          Hovering: <strong>{nodes.find(n => n.id === selectedNodeId)?.name}</strong>
        </div>
      )}
    </div>
  );
};

export default ForceGraph;