import { Controller, Post, Body } from '@nestjs/common';
import { ValidatorService, ValidationResult, ValidationConfig } from './validator.service';

@Controller('validator')
export class ValidatorController {
  constructor(private readonly validatorService: ValidatorService) {}

  @Post('validate')
  async validateDiagram(
    @Body() body: { 
      xml: string; 
      format: 'BPMN' | 'DRAWIO'; 
      config?: ValidationConfig 
    }
  ): Promise<ValidationResult> {
    return this.validatorService.validateDiagram(body.xml, body.format, body.config);
  }
}
