import { Module } from '@nestjs/common';
import { WorkItemsController } from './work-items.controller';
import { WorkItemsService } from './work-items.service';
import { RealtimeGateway } from '../../gateway/realtime.gateway';

@Module({
  controllers: [WorkItemsController],
  providers: [WorkItemsService, RealtimeGateway],
  exports: [WorkItemsService],
})
export class WorkItemsModule {}
