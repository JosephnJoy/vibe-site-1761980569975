import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import type { Simulation } from 'd3-force';
import type { Application, AppNode, Zone, Workflow, TooltipData } from '../types';

interface EcosystemMapProps {
  width: number;
  height: number;
  applications: Application[];
  zones: Zone[];
  activeWorkflow: Workflow | null;
  onNodeHover: (node: AppNode | null) => void;
  setTooltipData: React.Dispatch<React.SetStateAction<TooltipData | null>>;
}

const EcosystemMap: React.FC<EcosystemMapProps> = ({
  width,
  height,
  applications,
  zones,
  activeWorkflow,
  onNodeHover,
  setTooltipData
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<Simulation<AppNode, undefined> | null>(null);

  const nodes: AppNode[] = useMemo(() => applications.map(app => ({
    ...app,
    zoneData: app.zones.map(zid => zones.find(z => z.id === zid)).filter(Boolean) as Zone[],
  })), [applications, zones]);

  useEffect(() => {
    if (!svgRef.current || !nodes.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const centerX = width / 2;
    const centerY = height / 2;
    const zoneRadius = Math.min(width, height) * 0.35;
    const coreRadius = 80;

    const zonePositions: { [key: string]: { x: number, y: number } } = {};
    zones.forEach((zone, i) => {
      const angle = (i / zones.length) * 2 * Math.PI;
      zonePositions[zone.id] = {
        x: centerX + zoneRadius * Math.cos(angle),
        y: centerY + zoneRadius * Math.sin(angle),
      };
    });

    // Gradients for glows
    const defs = svg.append('defs');
    zones.forEach(zone => {
      const gradient = defs.append('radialGradient')
        .attr('id', `grad-${zone.id}`);
      gradient.append('stop').attr('offset', '0%').attr('stop-color', zone.color).attr('stop-opacity', 0.7);
      gradient.append('stop').attr('offset', '100%').attr('stop-color', zone.color).attr('stop-opacity', 0);
    });

    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });
    
    svg.call(zoom);
    
    // L2 Zones
    const zoneGroup = g.append('g').attr('class', 'zones');
    zoneGroup.selectAll('circle')
      .data(zones)
      .join('circle')
      .attr('cx', d => zonePositions[d.id].x)
      .attr('cy', d => zonePositions[d.id].y)
      .attr('r', 180)
      .attr('fill', d => `url(#grad-${d.id})`)
      .style('pointer-events', 'none');

    zoneGroup.selectAll('text')
      .data(zones)
      .join('text')
      .attr('x', d => zonePositions[d.id].x)
      .attr('y', d => zonePositions[d.id].y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', d => d.color)
      .attr('font-size', '16px')
      .attr('font-weight', '600')
      .text(d => d.name)
      .style('pointer-events', 'none')
      .style('opacity', 0.8)
      .classed('text-glow', true);

    // L1 Core - Rendered before nodes to be in the background
    const coreGroup = g.append('g').attr('class', 'core');
    coreGroup.append('circle')
      .attr('cx', centerX)
      .attr('cy', centerY)
      .attr('r', coreRadius)
      .attr('fill', '#111')
      .attr('stroke', '#444')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '8 4');
    
    // Core Model Labels
    const leftModels = ['Gemini', 'ChatGPT', 'Grok'];
    const rightModels = ['Claude'];
    const horizontalOffset = coreRadius * 0.45;
    const verticalSpacing = 22;

    leftModels.forEach((model, i) => {
        const totalHeight = (leftModels.length - 1) * verticalSpacing;
        const startY = centerY - totalHeight / 2;
        coreGroup.append('text')
            .attr('x', centerX - horizontalOffset)
            .attr('y', startY + i * verticalSpacing)
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('fill', 'white')
            .attr('font-size', '13px')
            .attr('font-weight', 'bold')
            .text(model)
            .classed('text-glow', true);
    });

    rightModels.forEach((model) => {
        coreGroup.append('text')
            .attr('x', centerX + horizontalOffset)
            .attr('y', centerY)
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('fill', 'white')
            .attr('font-size', '13px')
            .attr('font-weight', 'bold')
            .text(model)
            .classed('text-glow', true);
    });

    const linkGroup = g.append('g').attr('class', 'links');
    const nodeGroup = g.append('g').attr('class', 'nodes');

    // Simulation
    simulationRef.current = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(5))
      .force('collide', d3.forceCollide<AppNode>(d => d.size + 4).strength(0.8))
      .force('x', d3.forceX<AppNode>(d => {
        if (d.zones.length === 0) return centerX;
        const avgX = d.zones.reduce((sum, zid) => sum + zonePositions[zid].x, 0) / d.zones.length;
        if (d.id === 'canva') return avgX - 25;
        return avgX;
      }).strength(0.08))
      .force('y', d3.forceY<AppNode>(d => {
        if (d.zones.length === 0) return centerY;
        const avgY = d.zones.reduce((sum, zid) => sum + zonePositions[zid].y, 0) / d.zones.length;
        if (d.id === 'canva') return avgY - 25;
        return avgY;
      }).strength(0.08))
      .on('tick', ticked);

    function ticked() {
      nodeElements.attr('transform', d => `translate(${d.x}, ${d.y})`);
    }

    // L3 Nodes
    const nodeElements = nodeGroup.selectAll('g.node-group')
      .data(nodes, d => (d as AppNode).id)
      .join('g')
      .attr('class', 'node-group')
      .call(drag(simulationRef.current))
      .on('mouseover', (event, d) => {
        onNodeHover(d);
        const [x, y] = d3.pointer(event, document.body);
        setTooltipData({
          x: x + 15,
          y: y + 15,
          content: (
            <>
              <h3 className="font-bold text-base mb-1" style={{color: d.zoneData[0]?.color || '#fff'}}>{d.name}</h3>
              <p className="text-gray-300 text-xs mb-2">{d.description}</p>
              <p className="text-xs text-gray-500">Powered by: <span className="font-semibold">{d.core}</span></p>
            </>
          )
        });
      })
      .on('mouseout', () => {
        onNodeHover(null);
        setTooltipData(null);
      });

    nodeElements.append('circle')
      .attr('r', d => d.size)
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.5)
      .attr('fill', d => {
          if (d.zoneData.length > 1) {
              const gradId = `grad-${d.id}`;
              const gradient = defs.append('linearGradient')
                  .attr('id', gradId)
                  .attr('x1', '0%').attr('y1', '0%')
                  .attr('x2', '100%').attr('y2', '100%');
              d.zoneData.forEach((zone, i) => {
                  gradient.append('stop')
                      .attr('offset', `${(i / (d.zoneData.length - 1)) * 100}%`)
                      .attr('stop-color', zone.color);
              });
              return `url(#${gradId})`;
          }
          return d.zoneData[0]?.color || '#888';
      });

    nodeElements.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '.3em')
      .attr('fill', 'white')
      .attr('font-size', d => d.size < 20 ? '9px' : '11px')
      .attr('font-weight', '500')
      .text(d => d.name)
      .style('pointer-events', 'none');

    function drag(simulation: any) {
      function dragstarted(event: d3.D3DragEvent<Element, AppNode, AppNode>, d: AppNode) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        // FIX: Ensure 'x' and 'y' are treated as numbers for assignment to 'fx' and 'fy'.
        d.fx = d.x!;
        d.fy = d.y!;
      }
      function dragged(event: d3.D3DragEvent<Element, AppNode, AppNode>, d: AppNode) {
        // FIX: The event properties are numbers and can be assigned directly.
        d.fx = event.x;
        d.fy = event.y;
      }
      function dragended(event: d3.D3DragEvent<Element, AppNode, AppNode>, d: AppNode) {
        if (!event.active) simulation.alphaTarget(0);
        // FIX: Resetting fixed positions by assigning null.
        d.fx = null;
        d.fy = null;
      }
      return d3.drag<any, AppNode>().on('start', dragstarted).on('drag', dragged).on('end', dragended);
    }

    return () => {
      simulationRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, applications, zones]); // Data changes trigger re-render

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    let defs = svg.select('defs');
    if (defs.empty()) {
      defs = svg.append('defs');
    }
    const nodeElements = svg.selectAll<SVGCircleElement, AppNode>('g.node-group circle');
    const linkGroup = svg.select('g.links');

    linkGroup.selectAll('*').remove();
    nodeElements
        .transition().duration(300)
        .attr('r', d => d.size)
        .style('filter', null);
    
    svg.selectAll('g.node-group')
        .transition().duration(300)
        .style('opacity', 1);

    if (activeWorkflow) {
      const workflowNodeIds = new Set(activeWorkflow.steps);
      svg.selectAll<SVGGElement, AppNode>('g.node-group')
        .transition().duration(300)
        .style('opacity', d => workflowNodeIds.has(d.id) ? 1 : 0.2);

      nodeElements
        .filter(d => workflowNodeIds.has(d.id))
        .transition().duration(300)
        .attr('r', d => d.size * 1.2)
        .style('filter', 'url(#glow)');

      defs.append('filter')
        .attr('id', 'glow')
        .append('feGaussianBlur')
        .attr('stdDeviation', '3.5')
        .attr('result', 'coloredBlur')
      .select(function() { return this.parentNode; })
        .append('feMerge')
        .selectAll('feMergeNode')
        .data(['coloredBlur', 'SourceGraphic'])
        .enter().append('feMergeNode')
        .attr('in', d => d);
      
      const workflowNodes = nodes.filter(n => workflowNodeIds.has(n.id));
      const stepMap = new Map(activeWorkflow.steps.map((id, i) => [id, i]));
      workflowNodes.sort((a, b) => (stepMap.get(a.id) ?? 99) - (stepMap.get(b.id) ?? 99));

      for (let i = 0; i < workflowNodes.length - 1; i++) {
        const source = workflowNodes[i];
        const target = workflowNodes[i + 1];

        const link = linkGroup.append('path')
          .attr('d', () => {
            // FIX: Added non-null assertions (!) to x and y properties to ensure they are treated as numbers for arithmetic operations.
            const dx = target.x! - source.x!;
            const dy = target.y! - source.y!;
            const dr = Math.sqrt(dx * dx + dy * dy) * 1.5;
            return `M${source.x!},${source.y!}A${dr},${dr} 0 0,1 ${target.x!},${target.y!}`;
          })
          .attr('fill', 'none')
          .attr('stroke', '#fff')
          .attr('stroke-width', 2)
          .attr('stroke-opacity', 0.8)
          .attr('marker-end', 'url(#arrowhead)');
        
        const length = link.node()?.getTotalLength() || 0;
        link.attr("stroke-dasharray", length + " " + length)
            .attr("stroke-dashoffset", length)
            .transition()
            .duration(800)
            .delay(i * 600)
            .ease(d3.easeLinear)
            .attr("stroke-dashoffset", 0);
      }
      
      defs.append('marker')
          .attr('id', 'arrowhead')
          .attr('viewBox', '-0 -5 10 10')
          .attr('refX', 10)
          .attr('refY', 0)
          .attr('orient', 'auto')
          .attr('markerWidth', 5)
          .attr('markerHeight', 5)
          .attr('xoverflow', 'visible')
          .append('svg:path')
          .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
          .attr('fill', '#fff')
          .style('stroke', 'none');

    }
  }, [activeWorkflow, nodes]);


  return <svg ref={svgRef} width={width} height={height} className="bg-transparent"></svg>;
};

export default EcosystemMap;