import { Module } from '@nestjs/common';
import { DrmService } from './drm.service';
import { DrmController } from './drm.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [DrmService, PrismaService],
  controllers: [DrmController],
  exports: [DrmService],
})
export class DrmModule {}
