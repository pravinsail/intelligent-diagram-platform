import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RunsController } from './runs.controller';
import { RunsService } from './runs.service';
import { ArtifactsController } from './artifacts.controller';
import { ArtifactsService } from './artifacts.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [RunsController, ArtifactsController],
  providers: [RunsService, ArtifactsService],
})
export class AppModule {}
