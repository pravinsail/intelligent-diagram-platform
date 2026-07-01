import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LayoutController } from './layout.controller';
import { LayoutService } from './layout.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [LayoutController],
  providers: [LayoutService],
})
export class AppModule {}
