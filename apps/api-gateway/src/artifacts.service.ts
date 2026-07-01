import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHttpClient } from '@diagram-compiler/utils';

@Injectable()
export class ArtifactsService {
  private readonly logger = new Logger(ArtifactsService.name);
  private readonly httpClient = createHttpClient();

  constructor(private configService: ConfigService) {
    const minioUrl = this.configService.get('MINIO_URL', 'http://localhost:9000');
    this.httpClient = createHttpClient({ baseURL: minioUrl });
  }

  async getArtifact(artifactId: string): Promise<string> {
    this.logger.debug(`Getting artifact ${artifactId}`);

    try {
      const response = await this.httpClient.get(`/artifacts/${artifactId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get artifact ${artifactId}`, error);
      throw new Error(`Artifact ${artifactId} not found`);
    }
  }

  async getArtifactUrl(artifactId: string): Promise<string> {
    this.logger.debug(`Getting artifact URL for ${artifactId}`);

    try {
      const response = await this.httpClient.get(`/artifacts/${artifactId}/url`);
      return response.data.url;
    } catch (error) {
      this.logger.error(`Failed to get artifact URL for ${artifactId}`, error);
      throw new Error(`Artifact URL for ${artifactId} not found`);
    }
  }
}
