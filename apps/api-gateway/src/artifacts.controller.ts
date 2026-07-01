import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { ArtifactsService } from './artifacts.service';

@Controller('artifacts')
export class ArtifactsController {
  constructor(private readonly artifactsService: ArtifactsService) {}

  @Get(':id')
  async getArtifact(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const artifact = await this.artifactsService.getArtifact(id);
    
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename="diagram_${id}.xml"`);
    res.send(artifact);
  }

  @Get(':id/url')
  async getArtifactUrl(@Param('id') id: string): Promise<{ url: string }> {
    const url = await this.artifactsService.getArtifactUrl(id);
    return { url };
  }
}
