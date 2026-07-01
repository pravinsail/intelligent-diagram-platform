import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PolicyController } from './policy.controller';
import { PolicyService } from './policy.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [PolicyController],
  providers: [PolicyService],
})
export class AppModule {}
