import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RunRequest, RunStatus } from '@diagram-compiler/core-types';
import { createHttpClient } from '@diagram-compiler/utils';
import Redis from 'ioredis';
import Queue from 'bull';

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);
  private readonly redis: Redis;
  private readonly runsQueue: Queue.Queue;
  private readonly httpClient = createHttpClient();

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

    this.setupQueueProcessor();
  }

  private setupQueueProcessor(): void {
    this.runsQueue.process('process-run', async (job) => {
      const { runId, request } = job.data;
      
      this.logger.log(`Processing run ${runId}`, {
        projectId: request.projectId,
        targetTool: request.targetTool,
        mode: request.mode,
      });

      try {
        // Update status to running
        await this.updateRunStatus(runId, { status: 'running' });

        // Step 1: Policy validation
        await this.validatePolicy(request);

        // Step 2: LLM generation
        const llmOutput = await this.generateWithLLM(request);

        // Step 3: Diagram compilation
        const compiledDiagram = await this.compileDiagram(llmOutput, request.targetTool);

        // Step 4: Layout normalization
        const normalizedDiagram = await this.normalizeLayout(compiledDiagram, request.targetTool);

        // Step 5: Validation
        const validationResult = await this.validateDiagram(normalizedDiagram, request.targetTool);

        // Step 6: Store artifacts
        const artifactId = await this.storeArtifact(normalizedDiagram, request.targetTool);

        // Update status to completed
        await this.updateRunStatus(runId, {
          status: 'completed',
          output: artifactId,
          completedAt: new Date().toISOString(),
          usage: {
            tokens: 1000, // This would come from LLM response
            cost: 0.02,
            duration: Date.now() - job.timestamp,
          },
        });

        this.logger.log(`Run ${runId} completed successfully`);

      } catch (error) {
        this.logger.error(`Run ${runId} failed`, error);
        
        await this.updateRunStatus(runId, {
          status: 'failed',
          completedAt: new Date().toISOString(),
        });
      }
    });
  }

  private async validatePolicy(request: RunRequest): Promise<void> {
    this.logger.debug('Validating policy', { mode: request.mode, targetTool: request.targetTool });

    try {
      const policyServiceUrl = this.configService.get('POLICY_SERVICE_URL', 'http://localhost:3001');
      const response = await this.httpClient.post(`${policyServiceUrl}/api/v1/policy/validate`, {
        mode: request.mode,
        targetTool: request.targetTool,
        temperature: 0.7,
        maxTokens: 4000,
      });

      if (!response.data.allowed) {
        throw new Error(`Policy validation failed: ${response.data.violations.join(', ')}`);
      }
    } catch (error) {
      this.logger.error('Policy validation failed', error);
      throw error;
    }
  }

  private async generateWithLLM(request: RunRequest): Promise<string> {
    this.logger.debug('Generating with LLM');

    try {
      const llmServiceUrl = this.configService.get('LLM_SERVICE_URL', 'http://localhost:3002');
      const response = await this.httpClient.post(`${llmServiceUrl}/api/v1/llm/generate`, {
        promptXml: request.promptXml,
        config: {
          mode: request.mode,
          targetTool: request.targetTool,
          temperature: 0.7,
          maxTokens: 4000,
        },
        llmProfile: request.llmProfile,
      });

      return response.data.content;
    } catch (error) {
      this.logger.error('LLM generation failed', error);
      throw error;
    }
  }

  private async compileDiagram(llmOutput: string, targetTool: 'BPMN' | 'DRAWIO'): Promise<string> {
    this.logger.debug('Compiling diagram', { targetTool });

    try {
      const compilerServiceUrl = this.configService.get('COMPILER_SERVICE_URL', 'http://localhost:3003');
      const response = await this.httpClient.post(`${compilerServiceUrl}/api/v1/compiler/compile`, {
        llmOutput,
        targetTool,
        mode: 'strict',
      });

      return response.data.xml;
    } catch (error) {
      this.logger.error('Diagram compilation failed', error);
      throw error;
    }
  }

  private async normalizeLayout(xml: string, targetTool: 'BPMN' | 'DRAWIO'): Promise<string> {
    this.logger.debug('Normalizing layout', { targetTool });

    try {
      const layoutServiceUrl = this.configService.get('LAYOUT_SERVICE_URL', 'http://localhost:3004');
      const response = await this.httpClient.post(`${layoutServiceUrl}/api/v1/layout/normalize`, {
        xml,
        format: targetTool,
        config: {
          gridSize: 20,
          spacing: 40,
          orientation: 'auto',
        },
      });

      // Return the normalized XML (this would be reconstructed from the layout data)
      return xml; // Simplified for now
    } catch (error) {
      this.logger.error('Layout normalization failed', error);
      throw error;
    }
  }

  private async validateDiagram(xml: string, targetTool: 'BPMN' | 'DRAWIO'): Promise<any> {
    this.logger.debug('Validating diagram', { targetTool });

    try {
      const validatorServiceUrl = this.configService.get('VALIDATOR_SERVICE_URL', 'http://localhost:3005');
      const response = await this.httpClient.post(`${validatorServiceUrl}/api/v1/validator/validate`, {
        xml,
        format: targetTool,
        config: {
          level: 'strict',
          xsdValidation: true,
          semanticValidation: true,
        },
      });

      if (!response.data.valid) {
        throw new Error(`Diagram validation failed: ${response.data.errors.map(e => e.message).join(', ')}`);
      }

      return response.data;
    } catch (error) {
      this.logger.error('Diagram validation failed', error);
      throw error;
    }
  }

  private async storeArtifact(xml: string, targetTool: 'BPMN' | 'DRAWIO'): Promise<string> {
    this.logger.debug('Storing artifact', { targetTool });

    try {
      const minioUrl = this.configService.get('MINIO_URL', 'http://localhost:9000');
      const artifactId = `artifact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Store in MinIO (simplified)
      await this.httpClient.post(`${minioUrl}/artifacts/${artifactId}`, {
        content: xml,
        format: targetTool,
        metadata: {
          createdAt: new Date().toISOString(),
          format: targetTool,
        },
      });

      return artifactId;
    } catch (error) {
      this.logger.error('Artifact storage failed', error);
      throw error;
    }
  }

  private async updateRunStatus(runId: string, status: Partial<RunStatus>): Promise<void> {
    const currentStatus = await this.redis.get(`run:${runId}`);
    if (!currentStatus) {
      throw new Error(`Run ${runId} not found`);
    }

    const current = JSON.parse(currentStatus);
    const updated = {
      ...current,
      ...status,
      updatedAt: new Date().toISOString(),
    };

    await this.redis.setex(`run:${runId}`, 3600, JSON.stringify(updated));
  }
}
