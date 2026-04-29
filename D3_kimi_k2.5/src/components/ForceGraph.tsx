import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { NodeData, LinkData, ForceGraphProps } from '../types';

const colors = [
  '#5470c6',
  '#91cc75',
  '#fac858',
  '#ee6666',
  '#73c0de',
  '#3ba272',
  '#fc8452',
  '#9a60b4',
  '#ea7ccc',
];

export function ForceGraph({
  nodes,
  links,
  width = 800,
  height = 600,
}: ForceGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // 计算节点度数
    const degreeMap = new Map<string, number>();
    nodes.forEach((n) => degreeMap.set(n.id, 0));
    links.forEach((l) => {
      const s = typeof l.source === 'string' ? l.source : l.source.id;
      const t = typeof l.target === 'string' ? l.target : l.target.id;
      degreeMap.set(s, (degreeMap.get(s) || 0) + 1);
      degreeMap.set(t, (degreeMap.get(t) || 0) + 1);
    });

    const nodesWithDegree: NodeData[] = nodes.map((n) => ({
      ...n,
      degree: degreeMap.get(n.id) || 0,
    }));

    // 创建 links 的深拷贝，避免修改原始数据
    const linksCopy: LinkData[] = links.map((l) => ({ ...l }));

    // 缩放行为
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // 主容器
    const g = svg.append('g');

    // 力导向模拟
    const simulation = d3
      .forceSimulation<NodeData>(nodesWithDegree)
      .force(
        'link',
        d3
          .forceLink<NodeData, LinkData>(linksCopy)
          .id((d) => d.id)
          .distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide<NodeData>().radius((d) => getRadius(d.degree || 0) + 5));

    // 绘制连线
    const link = g
      .append('g')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .selectAll('line')
      .data(linksCopy)
      .join('line')
      .attr('stroke-width', 1.5);

    // 绘制节点
    const node = g
      .append('g')
      .selectAll('circle')
      .data(nodesWithDegree)
      .join('circle')
      .attr('r', (d) => getRadius(d.degree || 0))
      .attr('fill', (d) => colors[d.group % colors.length])
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer');

    // 节点标签
    const labels = g
      .append('g')
      .selectAll('text')
      .data(nodesWithDegree)
      .join('text')
      .text((d) => d.name)
      .attr('font-size', 12)
      .attr('fill', '#333')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => getRadius(d.degree || 0) + 14)
      .style('pointer-events', 'none');

    // 拖拽行为
    const dragBehavior = d3
      .drag<SVGCircleElement, NodeData>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(dragBehavior as any);

    // 高亮逻辑
    let highlightedId: string | null = null;

    const getConnectedIds = (id: string) => {
      const connected = new Set<string>();
      linksCopy.forEach((l) => {
        const s = typeof l.source === 'string' ? l.source : l.source.id;
        const t = typeof l.target === 'string' ? l.target : l.target.id;
        if (s === id) connected.add(t);
        if (t === id) connected.add(s);
      });
      return connected;
    };

    const applyHighlight = (highlightId: string | null) => {
      if (!highlightId) {
        node.attr('opacity', 1);
        link.attr('opacity', 1);
        labels.attr('opacity', 1);
        return;
      }

      const connectedIds = getConnectedIds(highlightId);

      node.attr('opacity', (d) =>
        d.id === highlightId || connectedIds.has(d.id) ? 1 : 0.2
      );

      link.attr('opacity', (d) => {
        const s = typeof d.source === 'string' ? d.source : d.source.id;
        const t = typeof d.target === 'string' ? d.target : d.target.id;
        return s === highlightId || t === highlightId ? 1 : 0.1;
      });

      labels.attr('opacity', (d) =>
        d.id === highlightId || connectedIds.has(d.id) ? 1 : 0.2
      );
    };

    node
      .on('mouseover', (_event, d) => {
        highlightedId = d.id;
        applyHighlight(d.id);
      })
      .on('mouseout', () => {
        highlightedId = null;
        applyHighlight(null);
      });

    // 更新位置
    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (typeof d.source !== 'string' ? d.source.x || 0 : 0))
        .attr('y1', (d) => (typeof d.source !== 'string' ? d.source.y || 0 : 0))
        .attr('x2', (d) => (typeof d.target !== 'string' ? d.target.x || 0 : 0))
        .attr('y2', (d) => (typeof d.target !== 'string' ? d.target.y || 0 : 0));

      node.attr('cx', (d) => d.x || 0).attr('cy', (d) => d.y || 0);

      labels.attr('x', (d) => d.x || 0).attr('y', (d) => d.y || 0);
    });

    return () => {
      simulation.stop();
    };
  }, [nodes, links, width, height]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      style={{
        border: '1px solid #ddd',
        background: '#fafafa',
        cursor: 'grab',
      }}
    />
  );
}

function getRadius(degree: number): number {
  const base = 8;
  const scale = Math.sqrt(degree) * 3;
  return Math.max(base, Math.min(base + scale, 30));
}
