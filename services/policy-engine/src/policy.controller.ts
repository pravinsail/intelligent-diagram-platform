import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { PolicyService } from './policy.service';
import { PolicyConfig, PolicyResult } from './policy';

@Controller('policy')
export class PolicyController {
  constructor(private readonly policyService: PolicyService) {}

  @Post('validate')
  validatePolicy(@Body() config: PolicyConfig): PolicyResult {
    return this.policyService.validatePolicy(config);
  }

  @Get('default/:mode/:targetTool')
  getDefaultConfig(
    @Param('mode') mode: 'strict' | 'creative',
    @Param('targetTool') targetTool: 'BPMN' | 'DRAWIO'
  ): PolicyConfig {
    return this.policyService.getDefaultConfig(mode, targetTool);
  }

  @Post('enforce/strict')
  enforceStrictMode(@Body() config: PolicyConfig): PolicyConfig {
    return this.policyService.enforceStrictMode(config);
  }

  @Post('enforce/creative')
  enforceCreativeMode(@Body() config: PolicyConfig): PolicyConfig {
    return this.policyService.enforceCreativeMode(config);
  }
}
