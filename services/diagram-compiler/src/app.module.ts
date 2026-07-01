import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CompilerController } from './compiler.controller';
import { CompilerService } from './compiler.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [CompilerController],
  providers: [CompilerService],
})
export class AppModule {}
