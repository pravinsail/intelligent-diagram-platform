import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@diagram-compiler/utils';

async function bootstrap() {
  const logger = new Logger('policy-engine');
  
  const app = await NestFactory.create(AppModule);
  
  app.enableCors();
  app.setGlobalPrefix('api/v1');
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  logger.info(`Policy Engine service running on port ${port}`);
}

bootstrap().catch((error) => {
  console.error('Failed to start Policy Engine service:', error);
  process.exit(1);
});
