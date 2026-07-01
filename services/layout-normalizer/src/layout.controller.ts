import { Controller, Post, Body } from '@nestjs/common';
import { LayoutService, LayoutConfig, NormalizedLayout } from './layout.service';

@Controller('layout')
export class LayoutController {
  constructor(private readonly layoutService: LayoutService) {}

  @Post('normalize')
  async normalizeLayout(
    @Body() body: { xml: string; format: 'BPMN' | 'DRAWIO'; config?: LayoutConfig }
  ): Promise<NormalizedLayout> {
    return this.layoutService.normalizeLayout(body.xml, body.format, body.config);
  }
}
