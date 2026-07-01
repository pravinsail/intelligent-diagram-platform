import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RunRequest, RunStatus, RunStatusSchema } from '@diagram-compiler/core-types';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import Queue from 'bull';

@Injectable()
export class RunsService {
  private readonly logger = new Logger(RunsService.name);
  private readonly redis: Redis;
  private readonly runsQueue: Queue.Queue;

  constructor(private configService: ConfigService) {
    this.redis = new Redis({
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
    });

    this.runsQueue = new Queue('runs', {
      redis: {
        host: this.configService.get('REDIS_HOST', 'localhost'),
        port: this.configService.get('REDIS_PORT', 6379),
      },
    });
  }

  async submitRun(request: RunRequest): Promise<string> {
    const runId = uuidv4();
    
    this.logger.log(`Submitting run ${runId}`, {
      projectId: request.projectId,
      targetTool: request.targetTool,
      mode: request.mode,
    });

    // Store run status
    const runStatus: RunStatus = {
      runId,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.redis.setex(`run:${runId}`, 3600, JSON.stringify(runStatus));

    // Add to queue
    await this.runsQueue.add('process-run', {
      runId,
      request,
    });

    return runId;
  }

  async getRunStatus(runId: string): Promise<RunStatus> {
    const statusData = await this.redis.get(`run:${runId}`);
    if (!statusData) {
      throw new Error(`Run ${runId} not found`);
    }

    return JSON.parse(statusData);
  }

  async getRunArtifacts(runId: string): Promise<string[]> {
    const artifacts = await this.redis.smembers(`run:${runId}:artifacts`);
    return artifacts;
  }

  async updateRunStatus(runId: string, status: Partial<RunStatus>): Promise<void> {
    const currentStatus = await this.getRunStatus(runId);
    const updatedStatus = {
      ...currentStatus,
      ...status,
      updatedAt: new Date().toISOString(),
    };

    await this.redis.setex(`run:${runId}`, 3600, JSON.stringify(updatedStatus));
  }
}
