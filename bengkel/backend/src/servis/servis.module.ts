import { Module } from '@nestjs/common';
import { ServisController } from './servis.controller';
import { ServisService } from './servis.service';

@Module({
  controllers: [ServisController],
  providers: [ServisService],
})
export class ServisModule {}
