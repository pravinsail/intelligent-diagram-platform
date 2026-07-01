import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@diagram-compiler/utils';

async function bootstrap() {
  const logger = new Logger('project-service');
  
  const app = await NestFactory.create(AppModule);
  
  app.enableCors();
  app.setGlobalPrefix('api/v1');
  
  const port = process.env.PORT || 3006;
  await app.listen(port);
  
  logger.info(`Project service running on port ${port}`);
}

bootstrap().catch((error) => {
  console.error('Failed to start Project service:', error);
  process.exit(1);
});
