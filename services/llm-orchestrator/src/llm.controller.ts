import { Controller, Post, Body } from '@nestjs/common';
import { LLMService, LLMRequest, LLMResponse } from './llm.service';

@Controller('llm')
export class LLMController {
  constructor(private readonly llmService: LLMService) {}

  @Post('generate')
  async generateDiagram(@Body() request: LLMRequest): Promise<LLMResponse> {
    return this.llmService.generateDiagram(request);
  }
}
