import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { RunsService } from './runs.service';
import { RunRequest, RunStatus, validateRunRequest } from '@diagram-compiler/core-types';

@Controller('runs')
export class RunsController {
  constructor(private readonly runsService: RunsService) {}

  @Post()
  async submitRun(@Body() request: RunRequest): Promise<{ runId: string }> {
    // Validate request
    const validatedRequest = validateRunRequest(request);
    
    // Submit to queue
    const runId = await this.runsService.submitRun(validatedRequest);
    
    return { runId };
  }

  @Get(':id')
  async getRunStatus(@Param('id') id: string): Promise<RunStatus> {
    return this.runsService.getRunStatus(id);
  }

  @Get(':id/artifacts')
  async getRunArtifacts(@Param('id') id: string): Promise<{ artifacts: string[] }> {
    const artifacts = await this.runsService.getRunArtifacts(id);
    return { artifacts };
  }
}
