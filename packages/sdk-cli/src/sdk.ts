import { HttpClient } from '@diagram-compiler/utils';
import { RunRequest, RunStatus, Project, ApiResponse } from '@diagram-compiler/core-types';

export interface SDKConfig {
  baseURL: string;
  apiKey?: string;
  timeout?: number;
}

export class DiagramCompilerSDK {
  private httpClient: HttpClient;

  constructor(config: SDKConfig) {
    this.httpClient = new HttpClient({
      baseURL: config.baseURL,
      timeout: config.timeout,
    });

    if (config.apiKey) {
      this.httpClient.setAuthToken(config.apiKey);
    }
  }

  // Authentication
  async login(email: string, password: string): Promise<{ token: string }> {
    const response = await this.httpClient.post('/auth/login', { email, password });
    return response.data;
  }

  // Projects
  async createProject(name: string, description?: string): Promise<Project> {
    const response = await this.httpClient.post('/projects', { name, description });
    return response.data;
  }

  async listProjects(): Promise<Project[]> {
    const response = await this.httpClient.get('/projects');
    return response.data;
  }

  async getProject(id: string): Promise<Project> {
    const response = await this.httpClient.get(`/projects/${id}`);
    return response.data;
  }

  // Runs
  async submitRun(request: RunRequest): Promise<{ runId: string }> {
    const response = await this.httpClient.post('/runs', request);
    return response.data;
  }

  async getRunStatus(runId: string): Promise<RunStatus> {
    const response = await this.httpClient.get(`/runs/${runId}`);
    return response.data;
  }

  async downloadArtifact(artifactId: string): Promise<Buffer> {
    const response = await this.httpClient.get(`/artifacts/${artifactId}`, {
      responseType: 'arraybuffer',
    });
    return Buffer.from(response.data);
  }

  async getArtifactUrl(artifactId: string): Promise<string> {
    const response = await this.httpClient.get(`/artifacts/${artifactId}/url`);
    return response.data.url;
  }

  // File operations
  async submitRunFromFile(
    projectId: string,
    filePath: string,
    targetTool: 'BPMN' | 'DRAWIO',
    mode: 'strict' | 'creative'
  ): Promise<{ runId: string }> {
    const fs = await import('fs/promises');
    const promptXml = await fs.readFile(filePath, 'utf-8');

    return this.submitRun({
      projectId,
      targetTool,
      mode,
      promptXml,
    });
  }
}
