import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ValidatorController } from './validator.controller';
import { ValidatorService } from './validator.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [ValidatorController],
  providers: [ValidatorService],
})
export class AppModule {}
