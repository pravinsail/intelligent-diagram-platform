import { Injectable, Logger } from '@nestjs/common';
import * as libxmljs from 'libxmljs';
import { parseString } from 'xml2js';

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  score: number;
}

export interface ValidationError {
  level: 'error' | 'warning';
  message: string;
  element?: string;
  line?: number;
  column?: number;
}

export interface ValidationWarning {
  message: string;
  element?: string;
  suggestion?: string;
}

export interface ValidationConfig {
  level: 'basic' | 'strict' | 'enterprise';
  rules?: string[];
  xsdValidation?: boolean;
  semanticValidation?: boolean;
}

@Injectable()
export class ValidatorService {
  private readonly logger = new Logger(ValidatorService.name);

  async validateDiagram(
    xml: string,
    format: 'BPMN' | 'DRAWIO',
    config: ValidationConfig = { level: 'basic' }
  ): Promise<ValidationResult> {
    this.logger.debug(`Validating ${format} diagram with ${config.level} level`);

    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    try {
      // Basic XML validation
      const xmlErrors = this.validateXMLStructure(xml);
      errors.push(...xmlErrors);

      // Format-specific validation
      if (format === 'BPMN') {
        const bpmnErrors = await this.validateBPMN(xml, config);
        errors.push(...bpmnErrors);
      } else if (format === 'DRAWIO') {
        const drawioErrors = await this.validateDrawIO(xml, config);
        errors.push(...drawioErrors);
      }

      // XSD validation if enabled
      if (config.xsdValidation) {
        const xsdErrors = await this.validateXSD(xml, format);
        errors.push(...xsdErrors);
      }

      // Semantic validation if enabled
      if (config.semanticValidation) {
        const semanticErrors = await this.validateSemantics(xml, format);
        errors.push(...semanticErrors);
      }

      // Calculate validation score
      const score = this.calculateScore(errors, warnings);

      return {
        valid: errors.filter(e => e.level === 'error').length === 0,
        errors,
        warnings,
        score,
      };
    } catch (error) {
      this.logger.error('Validation failed', error);
      return {
        valid: false,
        errors: [{
          level: 'error',
          message: `Validation failed: ${error.message}`,
        }],
        warnings: [],
        score: 0,
      };
    }
  }

  private validateXMLStructure(xml: string): ValidationError[] {
    const errors: ValidationError[] = [];

    try {
      libxmljs.parseXmlString(xml);
    } catch (error) {
      errors.push({
        level: 'error',
        message: `XML parsing error: ${error.message}`,
      });
    }

    return errors;
  }

  private async validateBPMN(xml: string, config: ValidationConfig): Promise<ValidationError[]> {
    const errors: ValidationError[] = [];

    try {
      const doc = libxmljs.parseXmlString(xml);
      
      // Check for required BPMN elements
      const requiredElements = ['definitions', 'process', 'bpmndi:BPMNDiagram'];
      for (const element of requiredElements) {
        if (!doc.find(`//${element}`).length) {
          errors.push({
            level: 'error',
            message: `Missing required BPMN element: ${element}`,
            element,
          });
        }
      }

      // Check for unique IDs
      const idElements = doc.find('//*[@id]');
      const ids = idElements.map(el => el.attr('id')?.value());
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      
      if (duplicateIds.length > 0) {
        errors.push({
          level: 'error',
          message: `Duplicate IDs found: ${duplicateIds.join(', ')}`,
        });
      }

      // Check for DI elements
      const processElements = doc.find('//process/*[@id]');
      const diElements = doc.find('//bpmndi:BPMNShape[@bpmnElement]');
      
      for (const processEl of processElements) {
        const id = processEl.attr('id')?.value();
        if (id && !diElements.some(di => di.attr('bpmnElement')?.value() === id)) {
          errors.push({
            level: 'warning',
            message: `Process element ${id} missing corresponding DI element`,
            element: id,
          });
        }
      }

      // Check for proper bounds
      const boundsElements = doc.find('//dc:Bounds');
      for (const bounds of boundsElements) {
        const x = parseFloat(bounds.attr('x')?.value() || '0');
        const y = parseFloat(bounds.attr('y')?.value() || '0');
        const width = parseFloat(bounds.attr('width')?.value() || '0');
        const height = parseFloat(bounds.attr('height')?.value() || '0');

        if (width <= 0 || height <= 0) {
          errors.push({
            level: 'error',
            message: `Invalid bounds: width=${width}, height=${height}`,
            element: bounds.attr('id')?.value(),
          });
        }

        if (x < 0 || y < 0) {
          errors.push({
            level: 'warning',
            message: `Negative coordinates: x=${x}, y=${y}`,
            element: bounds.attr('id')?.value(),
          });
        }
      }

    } catch (error) {
      errors.push({
        level: 'error',
        message: `BPMN validation error: ${error.message}`,
      });
    }

    return errors;
  }

  private async validateDrawIO(xml: string, config: ValidationConfig): Promise<ValidationError[]> {
    const errors: ValidationError[] = [];

    try {
      const doc = libxmljs.parseXmlString(xml);
      
      // Check for required draw.io elements
      const requiredElements = ['mxfile', 'mxGraphModel', 'root', 'mxCell'];
      for (const element of requiredElements) {
        if (!doc.find(`//${element}`).length) {
          errors.push({
            level: 'error',
            message: `Missing required draw.io element: ${element}`,
            element,
          });
        }
      }

      // Check for unique IDs
      const idElements = doc.find('//mxCell[@id]');
      const ids = idElements.map(el => el.attr('id')?.value());
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      
      if (duplicateIds.length > 0) {
        errors.push({
          level: 'error',
          message: `Duplicate IDs found: ${duplicateIds.join(', ')}`,
        });
      }

      // Check for proper geometry
      const geometryElements = doc.find('//mxGeometry');
      for (const geometry of geometryElements) {
        const x = parseFloat(geometry.attr('x')?.value() || '0');
        const y = parseFloat(geometry.attr('y')?.value() || '0');
        const width = parseFloat(geometry.attr('width')?.value() || '0');
        const height = parseFloat(geometry.attr('height')?.value() || '0');

        if (width < 0 || height < 0) {
          errors.push({
            level: 'error',
            message: `Invalid geometry: width=${width}, height=${height}`,
            element: geometry.parent()?.attr('id')?.value(),
          });
        }
      }

      // Check for edge connectivity
      const edgeElements = doc.find('//mxCell[@edge="1"]');
      for (const edge of edgeElements) {
        const source = edge.attr('source')?.value();
        const target = edge.attr('target')?.value();
        
        if (!source || !target) {
          errors.push({
            level: 'error',
            message: 'Edge missing source or target reference',
            element: edge.attr('id')?.value(),
          });
        }
      }

    } catch (error) {
      errors.push({
        level: 'error',
        message: `Draw.io validation error: ${error.message}`,
      });
    }

    return errors;
  }

  private async validateXSD(xml: string, format: 'BPMN' | 'DRAWIO'): Promise<ValidationError[]> {
    const errors: ValidationError[] = [];

    try {
      // XSD validation would be implemented here
      // For now, we'll do basic structure validation
      this.logger.debug(`XSD validation for ${format} not yet implemented`);
    } catch (error) {
      errors.push({
        level: 'error',
        message: `XSD validation error: ${error.message}`,
      });
    }

    return errors;
  }

  private async validateSemantics(xml: string, format: 'BPMN' | 'DRAWIO'): Promise<ValidationError[]> {
    const errors: ValidationError[] = [];

    try {
      // Semantic validation would be implemented here
      // This would check business logic, flow consistency, etc.
      this.logger.debug(`Semantic validation for ${format} not yet implemented`);
    } catch (error) {
      errors.push({
        level: 'error',
        message: `Semantic validation error: ${error.message}`,
      });
    }

    return errors;
  }

  private calculateScore(errors: ValidationError[], warnings: ValidationWarning[]): number {
    const errorCount = errors.filter(e => e.level === 'error').length;
    const warningCount = errors.filter(e => e.level === 'warning').length + warnings.length;
    
    // Simple scoring: 100 - (errors * 20) - (warnings * 5)
    const score = Math.max(0, 100 - (errorCount * 20) - (warningCount * 5));
    
    return Math.round(score);
  }
}
