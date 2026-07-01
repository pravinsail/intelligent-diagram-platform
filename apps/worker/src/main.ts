import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@diagram-compiler/utils';

async function bootstrap() {
  const logger = new Logger('worker');
  
  const app = await NestFactory.create(AppModule);
  
  // Initialize worker service
  const workerService = app.get('WorkerService');
  
  logger.info('Worker service started and listening for jobs');
}

bootstrap().catch((error) => {
  console.error('Failed to start Worker service:', error);
  process.exit(1);
});
