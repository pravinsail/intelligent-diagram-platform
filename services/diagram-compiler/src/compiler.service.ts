import { Injectable, Logger } from '@nestjs/common';
import { BPMNGenerator, BPMNProcess } from './bpmn-generator';
import { DrawIOGenerator, DrawIOModel } from './drawio-generator';
import { TargetTool } from '@diagram-compiler/core-types';

export interface CompilerRequest {
  llmOutput: string;
  targetTool: TargetTool;
  mode: 'strict' | 'creative';
}

export interface CompilerResponse {
  xml: string;
  format: string;
  elementCount: number;
  edgeCount: number;
}

@Injectable()
export class CompilerService {
  private readonly logger = new Logger(CompilerService.name);
  private readonly bpmnGenerator: BPMNGenerator;
  private readonly drawioGenerator: DrawIOGenerator;

  constructor() {
    this.bpmnGenerator = new BPMNGenerator();
    this.drawioGenerator = new DrawIOGenerator();
  }

  async compileDiagram(request: CompilerRequest): Promise<CompilerResponse> {
    this.logger.log(`Compiling diagram for ${request.targetTool} in ${request.mode} mode`);

    try {
      if (request.targetTool === 'BPMN') {
        return this.compileBPMN(request);
      } else {
        return this.compileDrawIO(request);
      }
    } catch (error) {
      this.logger.error('Diagram compilation failed', error);
      throw new Error(`Diagram compilation failed: ${error.message}`);
    }
  }

  private compileBPMN(request: CompilerRequest): CompilerResponse {
    this.logger.debug('Compiling BPMN diagram');

    // Parse LLM output to extract BPMN elements
    const process = this.bpmnGenerator.parseLLMOutput(request.llmOutput);
    
    // Generate BPMN XML
    const xml = this.bpmnGenerator.generateBPMN(process);

    return {
      xml,
      format: 'BPMN',
      elementCount: process.elements.length,
      edgeCount: process.edges.length,
    };
  }

  private compileDrawIO(request: CompilerRequest): CompilerResponse {
    this.logger.debug('Compiling draw.io diagram');

    // Parse LLM output to extract draw.io elements
    const model = this.drawioGenerator.parseLLMOutput(request.llmOutput);
    
    // Generate draw.io XML
    const xml = this.drawioGenerator.generateDrawIO(model);

    return {
      xml,
      format: 'DRAWIO',
      elementCount: model.elements.length,
      edgeCount: model.edges.length,
    };
  }

  validateOutput(xml: string, format: string): boolean {
    this.logger.debug(`Validating ${format} output`);

    try {
      if (format === 'BPMN') {
        return this.validateBPMN(xml);
      } else if (format === 'DRAWIO') {
        return this.validateDrawIO(xml);
      }
      return false;
    } catch (error) {
      this.logger.error('Validation failed', error);
      return false;
    }
  }

  private validateBPMN(xml: string): boolean {
    // Basic BPMN validation
    const requiredElements = [
      'definitions',
      'process',
      'bpmndi:BPMNDiagram',
      'bpmndi:BPMNPlane',
    ];

    return requiredElements.every(element => xml.includes(element));
  }

  private validateDrawIO(xml: string): boolean {
    // Basic draw.io validation
    const requiredElements = [
      'mxfile',
      'mxGraphModel',
      'root',
      'mxCell',
    ];

    return requiredElements.every(element => xml.includes(element));
  }
}
