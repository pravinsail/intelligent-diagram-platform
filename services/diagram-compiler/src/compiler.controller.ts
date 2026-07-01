import { Controller, Post, Body } from '@nestjs/common';
import { CompilerService, CompilerRequest, CompilerResponse } from './compiler.service';

@Controller('compiler')
export class CompilerController {
  constructor(private readonly compilerService: CompilerService) {}

  @Post('compile')
  async compileDiagram(@Body() request: CompilerRequest): Promise<CompilerResponse> {
    return this.compilerService.compileDiagram(request);
  }

  @Post('validate')
  async validateOutput(@Body() body: { xml: string; format: string }): Promise<{ valid: boolean }> {
    const valid = this.compilerService.validateOutput(body.xml, body.format);
    return { valid };
  }
}
