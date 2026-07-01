import { v4 as uuidv4 } from 'uuid';
import { Logger } from '@diagram-compiler/utils';

export interface BPMNElement {
  id: string;
  type: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BPMNEdge {
  id: string;
  source: string;
  target: string;
  waypoints: Array<{ x: number; y: number }>;
}

export interface BPMNProcess {
  id: string;
  name: string;
  elements: BPMNElement[];
  edges: BPMNEdge[];
}

export class BPMNGenerator {
  private readonly logger = new Logger(BPMNGenerator.name);

  generateBPMN(process: BPMNProcess): string {
    this.logger.debug('Generating BPMN XML', { processId: process.id });

    const definitionsId = uuidv4();
    const diagramId = uuidv4();
    const planeId = uuidv4();

    const bpmnXml = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
             xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
             xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             id="${definitionsId}"
             targetNamespace="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xsi:schemaLocation="http://www.omg.org/spec/BPMN/20100524/MODEL http://www.omg.org/spec/BPMN/20100524/MODEL
                                 http://www.omg.org/spec/BPMN/20100524/DI http://www.omg.org/spec/BPMN/20100524/DI
                                 http://www.omg.org/spec/DD/20100524/DC http://www.omg.org/spec/DD/20100524/DC
                                 http://www.omg.org/spec/DD/20100524/DI http://www.omg.org/spec/DD/20100524/DI">
  
  <process id="${process.id}" name="${process.name}" isExecutable="true">
    ${this.generateProcessElements(process.elements)}
    ${this.generateProcessEdges(process.edges)}
  </process>

  <bpmndi:BPMNDiagram id="${diagramId}">
    <bpmndi:BPMNPlane id="${planeId}" bpmnElement="${process.id}">
      ${this.generateDIElements(process.elements)}
      ${this.generateDIEdges(process.edges)}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</definitions>`;

    return bpmnXml;
  }

  private generateProcessElements(elements: BPMNElement[]): string {
    return elements.map(element => {
      switch (element.type) {
        case 'startEvent':
          return `    <startEvent id="${element.id}" name="${element.name || 'Start'}"/>`;
        case 'endEvent':
          return `    <endEvent id="${element.id}" name="${element.name || 'End'}"/>`;
        case 'task':
          return `    <task id="${element.id}" name="${element.name || 'Task'}"/>`;
        case 'userTask':
          return `    <userTask id="${element.id}" name="${element.name || 'User Task'}"/>`;
        case 'serviceTask':
          return `    <serviceTask id="${element.id}" name="${element.name || 'Service Task'}"/>`;
        case 'exclusiveGateway':
          return `    <exclusiveGateway id="${element.id}" name="${element.name || 'Gateway'}"/>`;
        case 'parallelGateway':
          return `    <parallelGateway id="${element.id}" name="${element.name || 'Gateway'}"/>`;
        default:
          return `    <task id="${element.id}" name="${element.name || 'Task'}"/>`;
      }
    }).join('\n');
  }

  private generateProcessEdges(edges: BPMNEdge[]): string {
    return edges.map(edge => {
      return `    <sequenceFlow id="${edge.id}" sourceRef="${edge.source}" targetRef="${edge.target}"/>`;
    }).join('\n');
  }

  private generateDIElements(elements: BPMNElement[]): string {
    return elements.map(element => {
      const bounds = `<dc:Bounds x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}"/>`;
      
      switch (element.type) {
        case 'startEvent':
          return `      <bpmndi:BPMNShape id="${element.id}_di" bpmnElement="${element.id}">
        ${bounds}
      </bpmndi:BPMNShape>`;
        case 'endEvent':
          return `      <bpmndi:BPMNShape id="${element.id}_di" bpmnElement="${element.id}">
        ${bounds}
      </bpmndi:BPMNShape>`;
        case 'task':
        case 'userTask':
        case 'serviceTask':
          return `      <bpmndi:BPMNShape id="${element.id}_di" bpmnElement="${element.id}">
        ${bounds}
      </bpmndi:BPMNShape>`;
        case 'exclusiveGateway':
        case 'parallelGateway':
          return `      <bpmndi:BPMNShape id="${element.id}_di" bpmnElement="${element.id}">
        ${bounds}
      </bpmndi:BPMNShape>`;
        default:
          return `      <bpmndi:BPMNShape id="${element.id}_di" bpmnElement="${element.id}">
        ${bounds}
      </bpmndi:BPMNShape>`;
      }
    }).join('\n');
  }

  private generateDIEdges(edges: BPMNEdge[]): string {
    return edges.map(edge => {
      const waypoints = edge.waypoints.map(wp => `<di:waypoint x="${wp.x}" y="${wp.y}"/>`).join('\n        ');
      return `      <bpmndi:BPMNEdge id="${edge.id}_di" bpmnElement="${edge.id}">
        ${waypoints}
      </bpmndi:BPMNEdge>`;
    }).join('\n');
  }

  parseLLMOutput(llmOutput: string): BPMNProcess {
    this.logger.debug('Parsing LLM output for BPMN elements');

    // This is a simplified parser - in production, you'd use a proper XML parser
    // and extract elements from the LLM-generated BPMN XML
    const processId = uuidv4();
    const elements: BPMNElement[] = [];
    const edges: BPMNEdge[] = [];

    // Basic parsing logic - extract elements and edges from XML
    // This would be more sophisticated in a real implementation
    const elementMatches = llmOutput.match(/<(\w+)\s+id="([^"]+)"[^>]*>/g);
    if (elementMatches) {
      elementMatches.forEach((match, index) => {
        const idMatch = match.match(/id="([^"]+)"/);
        const nameMatch = match.match(/name="([^"]+)"/);
        const typeMatch = match.match(/<(\w+)/);
        
        if (idMatch && typeMatch) {
          elements.push({
            id: idMatch[1],
            type: this.mapElementType(typeMatch[1]),
            name: nameMatch ? nameMatch[1] : undefined,
            x: 100 + (index * 200),
            y: 100,
            width: 120,
            height: 80,
          });
        }
      });
    }

    return {
      id: processId,
      name: 'Generated Process',
      elements,
      edges,
    };
  }

  private mapElementType(xmlType: string): string {
    const typeMap: Record<string, string> = {
      'startEvent': 'startEvent',
      'endEvent': 'endEvent',
      'task': 'task',
      'userTask': 'userTask',
      'serviceTask': 'serviceTask',
      'exclusiveGateway': 'exclusiveGateway',
      'parallelGateway': 'parallelGateway',
    };
    
    return typeMap[xmlType] || 'task';
  }
}
