import { Injectable, Logger } from '@nestjs/common';

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutConfig {
  gridSize?: number;
  spacing?: number;
  orientation?: 'horizontal' | 'vertical' | 'auto';
  laneSpacing?: number;
}

export interface NormalizedLayout {
  elements: Array<{
    id: string;
    bounds: Bounds;
    type: string;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    waypoints: Point[];
  }>;
}

@Injectable()
export class LayoutService {
  private readonly logger = new Logger(LayoutService.name);

  normalizeLayout(
    xml: string,
    format: 'BPMN' | 'DRAWIO',
    config: LayoutConfig = {}
  ): NormalizedLayout {
    this.logger.debug(`Normalizing layout for ${format}`, config);

    const defaultConfig: Required<LayoutConfig> = {
      gridSize: 20,
      spacing: 40,
      orientation: 'auto',
      laneSpacing: 120,
    };

    const finalConfig = { ...defaultConfig, ...config };

    if (format === 'BPMN') {
      return this.normalizeBPMLayout(xml, finalConfig);
    } else {
      return this.normalizeDrawIOLayout(xml, finalConfig);
    }
  }

  private normalizeBPMLayout(xml: string, config: Required<LayoutConfig>): NormalizedLayout {
    this.logger.debug('Normalizing BPMN layout');

    // Extract elements and edges from BPMN XML
    const elements = this.extractBPMElements(xml);
    const edges = this.extractBPMEdges(xml);

    // Apply grid snapping
    const normalizedElements = elements.map(element => ({
      ...element,
      bounds: this.gridSnap(element.bounds, config.gridSize),
    }));

    // Apply lane spacing for swimlanes
    const laneSpacedElements = this.applyLaneSpacing(normalizedElements, config.laneSpacing);

    // Generate orthogonal routing for edges
    const normalizedEdges = edges.map(edge => ({
      ...edge,
      waypoints: this.generateOrthogonalRoute(edge, laneSpacedElements, config),
    }));

    return {
      elements: laneSpacedElements,
      edges: normalizedEdges,
    };
  }

  private normalizeDrawIOLayout(xml: string, config: Required<LayoutConfig>): NormalizedLayout {
    this.logger.debug('Normalizing draw.io layout');

    // Extract elements and edges from draw.io XML
    const elements = this.extractDrawIOElements(xml);
    const edges = this.extractDrawIOEdges(xml);

    // Apply grid snapping
    const normalizedElements = elements.map(element => ({
      ...element,
      bounds: this.gridSnap(element.bounds, config.gridSize),
    }));

    // Apply spacing between elements
    const spacedElements = this.applyElementSpacing(normalizedElements, config.spacing);

    // Generate orthogonal routing for edges
    const normalizedEdges = edges.map(edge => ({
      ...edge,
      waypoints: this.generateOrthogonalRoute(edge, spacedElements, config),
    }));

    return {
      elements: spacedElements,
      edges: normalizedEdges,
    };
  }

  private extractBPMElements(xml: string): Array<{ id: string; bounds: Bounds; type: string }> {
    const elements: Array<{ id: string; bounds: Bounds; type: string }> = [];
    
    // Parse BPMN elements from XML
    // This is simplified - in production, use a proper XML parser
    const shapeMatches = xml.match(/<bpmndi:BPMNShape[^>]*>/g);
    if (shapeMatches) {
      shapeMatches.forEach((match, index) => {
        const idMatch = match.match(/id="([^"]+)"/);
        const bpmnElementMatch = match.match(/bpmnElement="([^"]+)"/);
        
        if (idMatch && bpmnElementMatch) {
          elements.push({
            id: bpmnElementMatch[1],
            bounds: {
              x: 100 + (index * 200),
              y: 100,
              width: 120,
              height: 80,
            },
            type: 'shape',
          });
        }
      });
    }

    return elements;
  }

  private extractBPMEdges(xml: string): Array<{ id: string; source: string; target: string; waypoints: Point[] }> {
    const edges: Array<{ id: string; source: string; target: string; waypoints: Point[] }> = [];
    
    // Parse BPMN edges from XML
    const edgeMatches = xml.match(/<bpmndi:BPMNEdge[^>]*>/g);
    if (edgeMatches) {
      edgeMatches.forEach((match, index) => {
        const idMatch = match.match(/id="([^"]+)"/);
        const bpmnElementMatch = match.match(/bpmnElement="([^"]+)"/);
        
        if (idMatch && bpmnElementMatch) {
          edges.push({
            id: bpmnElementMatch[1],
            source: `source_${index}`,
            target: `target_${index}`,
            waypoints: [
              { x: 100 + (index * 50), y: 100 },
              { x: 200 + (index * 50), y: 200 },
            ],
          });
        }
      });
    }

    return edges;
  }

  private extractDrawIOElements(xml: string): Array<{ id: string; bounds: Bounds; type: string }> {
    const elements: Array<{ id: string; bounds: Bounds; type: string }> = [];
    
    // Parse draw.io elements from XML
    const cellMatches = xml.match(/<mxCell[^>]*>/g);
    if (cellMatches) {
      cellMatches.forEach((match, index) => {
        const idMatch = match.match(/id="([^"]+)"/);
        const parentMatch = match.match(/parent="1"/);
        
        if (idMatch && parentMatch) {
          elements.push({
            id: idMatch[1],
            bounds: {
              x: 100 + (index * 150),
              y: 100,
              width: 120,
              height: 80,
            },
            type: 'shape',
          });
        }
      });
    }

    return elements;
  }

  private extractDrawIOEdges(xml: string): Array<{ id: string; source: string; target: string; waypoints: Point[] }> {
    const edges: Array<{ id: string; source: string; target: string; waypoints: Point[] }> = [];
    
    // Parse draw.io edges from XML
    const edgeMatches = xml.match(/<mxCell[^>]*edge="1"[^>]*>/g);
    if (edgeMatches) {
      edgeMatches.forEach((match, index) => {
        const idMatch = match.match(/id="([^"]+)"/);
        const sourceMatch = match.match(/source="([^"]+)"/);
        const targetMatch = match.match(/target="([^"]+)"/);
        
        if (idMatch && sourceMatch && targetMatch) {
          edges.push({
            id: idMatch[1],
            source: sourceMatch[1],
            target: targetMatch[1],
            waypoints: [
              { x: 100 + (index * 50), y: 100 },
              { x: 200 + (index * 50), y: 200 },
            ],
          });
        }
      });
    }

    return edges;
  }

  private gridSnap(bounds: Bounds, gridSize: number): Bounds {
    return {
      x: Math.round(bounds.x / gridSize) * gridSize,
      y: Math.round(bounds.y / gridSize) * gridSize,
      width: Math.round(bounds.width / gridSize) * gridSize,
      height: Math.round(bounds.height / gridSize) * gridSize,
    };
  }

  private applyLaneSpacing(
    elements: Array<{ id: string; bounds: Bounds; type: string }>,
    laneSpacing: number
  ): Array<{ id: string; bounds: Bounds; type: string }> {
    return elements.map((element, index) => ({
      ...element,
      bounds: {
        ...element.bounds,
        y: element.bounds.y + (index * laneSpacing),
      },
    }));
  }

  private applyElementSpacing(
    elements: Array<{ id: string; bounds: Bounds; type: string }>,
    spacing: number
  ): Array<{ id: string; bounds: Bounds; type: string }> {
    return elements.map((element, index) => ({
      ...element,
      bounds: {
        ...element.bounds,
        x: element.bounds.x + (index * spacing),
      },
    }));
  }

  private generateOrthogonalRoute(
    edge: { id: string; source: string; target: string; waypoints: Point[] },
    elements: Array<{ id: string; bounds: Bounds; type: string }>,
    config: Required<LayoutConfig>
  ): Point[] {
    const sourceElement = elements.find(e => e.id === edge.source);
    const targetElement = elements.find(e => e.id === edge.target);

    if (!sourceElement || !targetElement) {
      return edge.waypoints;
    }

    // Generate orthogonal route between source and target
    const sourceCenter = {
      x: sourceElement.bounds.x + sourceElement.bounds.width / 2,
      y: sourceElement.bounds.y + sourceElement.bounds.height / 2,
    };

    const targetCenter = {
      x: targetElement.bounds.x + targetElement.bounds.width / 2,
      y: targetElement.bounds.y + targetElement.bounds.height / 2,
    };

    // Simple orthogonal routing
    const waypoints: Point[] = [
      sourceCenter,
      { x: sourceCenter.x, y: targetCenter.y },
      targetCenter,
    ];

    return waypoints.map(point => this.gridSnap(point, config.gridSize));
  }

  private gridSnap(point: Point, gridSize: number): Point {
    return {
      x: Math.round(point.x / gridSize) * gridSize,
      y: Math.round(point.y / gridSize) * gridSize,
    };
  }
}
