import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { StorageModule } from '../storage/storage.module';
import { WorkItemsModule } from '../work-items/work-items.module';

@Module({
  imports: [StorageModule, WorkItemsModule],
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
