import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LLMController } from './llm.controller';
import { LLMService } from './llm.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [LLMController],
  providers: [LLMService],
})
export class AppModule {}
