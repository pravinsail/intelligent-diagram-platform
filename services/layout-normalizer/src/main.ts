import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@diagram-compiler/utils';

async function bootstrap() {
  const logger = new Logger('layout-normalizer');
  
  const app = await NestFactory.create(AppModule);
  
  app.enableCors();
  app.setGlobalPrefix('api/v1');
  
  const port = process.env.PORT || 3004;
  await app.listen(port);
  
  logger.info(`Layout Normalizer service running on port ${port}`);
}

bootstrap().catch((error) => {
  console.error('Failed to start Layout Normalizer service:', error);
  process.exit(1);
});
