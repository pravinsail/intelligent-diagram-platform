import { v4 as uuidv4 } from 'uuid';
import { Logger } from '@diagram-compiler/utils';

export interface DrawIOElement {
  id: string;
  type: string;
  value: string;
  x: number;
  y: number;
  width: number;
  height: number;
  style?: string;
}

export interface DrawIOEdge {
  id: string;
  source: string;
  target: string;
  waypoints: Array<{ x: number; y: number }>;
  style?: string;
}

export interface DrawIOModel {
  elements: DrawIOElement[];
  edges: DrawIOEdge[];
}

export class DrawIOGenerator {
  private readonly logger = new Logger(DrawIOGenerator.name);

  generateDrawIO(model: DrawIOModel): string {
    this.logger.debug('Generating draw.io XML', { elementCount: model.elements.length });

    const mxfileId = uuidv4();
    const graphModelId = uuidv4();
    const rootId = uuidv4();

    const drawioXml = `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="Diagram Compiler Platform" modified="true" version="1.0" type="device">
  <diagram id="${mxfileId}" name="Generated Diagram">
    <mxGraphModel dx="1422" dy="794" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1169" pageHeight="827" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${this.generateMxCells(model.elements, model.edges)}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;

    return drawioXml;
  }

  private generateMxCells(elements: DrawIOElement[], edges: DrawIOEdge[]): string {
    const cells: string[] = [];

    // Generate element cells
    elements.forEach(element => {
      const geometry = `<mxGeometry x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" as="geometry"/>`;
      const style = element.style ? ` style="${element.style}"` : '';
      
      cells.push(`        <mxCell id="${element.id}" value="${element.value}" parent="1"${style}>
          ${geometry}
        </mxCell>`);
    });

    // Generate edge cells
    edges.forEach(edge => {
      const waypoints = edge.waypoints.map(wp => `${wp.x},${wp.y}`).join(';');
      const geometry = `<mxGeometry relative="1" as="geometry">
          <mxPoint x="${edge.waypoints[0]?.x || 0}" y="${edge.waypoints[0]?.y || 0}" as="sourcePoint"/>
          <mxPoint x="${edge.waypoints[edge.waypoints.length - 1]?.x || 0}" y="${edge.waypoints[edge.waypoints.length - 1]?.y || 0}" as="targetPoint"/>
          <Array as="points">
            ${edge.waypoints.slice(1, -1).map(wp => `<mxPoint x="${wp.x}" y="${wp.y}"/>`).join('')}
          </Array>
        </mxGeometry>`;
      const style = edge.style ? ` style="${edge.style}"` : '';
      
      cells.push(`        <mxCell id="${edge.id}" value="" parent="1" source="${edge.source}" target="${edge.target}" edge="1"${style}>
          ${geometry}
        </mxCell>`);
    });

    return cells.join('\n');
  }

  parseLLMOutput(llmOutput: string): DrawIOModel {
    this.logger.debug('Parsing LLM output for draw.io elements');

    const elements: DrawIOElement[] = [];
    const edges: DrawIOEdge[] = [];

    // Basic parsing logic - extract elements and edges from XML
    // This would be more sophisticated in a real implementation
    const cellMatches = llmOutput.match(/<mxCell[^>]*>/g);
    if (cellMatches) {
      cellMatches.forEach((match, index) => {
        const idMatch = match.match(/id="([^"]+)"/);
        const valueMatch = match.match(/value="([^"]*)"/);
        const parentMatch = match.match(/parent="([^"]+)"/);
        const sourceMatch = match.match(/source="([^"]+)"/);
        const targetMatch = match.match(/target="([^"]+)"/);
        const edgeMatch = match.match(/edge="1"/);
        
        if (idMatch) {
          if (edgeMatch && sourceMatch && targetMatch) {
            // This is an edge
            edges.push({
              id: idMatch[1],
              source: sourceMatch[1],
              target: targetMatch[1],
              waypoints: [
                { x: 100 + (index * 50), y: 100 },
                { x: 200 + (index * 50), y: 200 },
              ],
            });
          } else if (parentMatch && parentMatch[1] === '1') {
            // This is an element
            elements.push({
              id: idMatch[1],
              type: 'shape',
              value: valueMatch ? valueMatch[1] : '',
              x: 100 + (index * 150),
              y: 100,
              width: 120,
              height: 80,
            });
          }
        }
      });
    }

    return { elements, edges };
  }

  createStandardShapes(): DrawIOElement[] {
    return [
      {
        id: 'start',
        type: 'ellipse',
        value: 'Start',
        x: 50,
        y: 50,
        width: 60,
        height: 60,
        style: 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;',
      },
      {
        id: 'process',
        type: 'rectangle',
        value: 'Process',
        x: 150,
        y: 50,
        width: 120,
        height: 80,
        style: 'rounded=1;whiteSpace=wrap;html=1;',
      },
      {
        id: 'decision',
        type: 'rhombus',
        value: 'Decision',
        x: 300,
        y: 50,
        width: 100,
        height: 80,
        style: 'rhombus;whiteSpace=wrap;html=1;',
      },
      {
        id: 'end',
        type: 'ellipse',
        value: 'End',
        x: 450,
        y: 50,
        width: 60,
        height: 60,
        style: 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;',
      },
    ];
  }

  createStandardEdges(): DrawIOEdge[] {
    return [
      {
        id: 'edge1',
        source: 'start',
        target: 'process',
        waypoints: [
          { x: 80, y: 80 },
          { x: 150, y: 90 },
        ],
      },
      {
        id: 'edge2',
        source: 'process',
        target: 'decision',
        waypoints: [
          { x: 270, y: 90 },
          { x: 300, y: 90 },
        ],
      },
      {
        id: 'edge3',
        source: 'decision',
        target: 'end',
        waypoints: [
          { x: 400, y: 90 },
          { x: 450, y: 80 },
        ],
      },
    ];
  }
}
