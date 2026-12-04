import { Module } from '@nestjs/common';

import { EmployeeModule } from '../employee/employee.module';
import { EmployeeRailwayModule } from '../employee-railway/employee-railway.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { ShiftModule } from '../shift/shift.module';
import { TeamModule } from '../team/team.module';
import { WorkshopModule } from '../workshop/workshop.module';

import { EmployeeRailwayManagementController } from './employee-railway-management.controller';
import { EmployeeRailwayManagementService } from './employee-railway-management.service';

@Module({
  imports: [
    EmployeeModule,
    EmployeeRailwayModule,
    ScheduleModule,
    ShiftModule,
    TeamModule,
    WorkshopModule,
  ],
  controllers: [EmployeeRailwayManagementController],
  providers: [EmployeeRailwayManagementService],
  exports: [EmployeeRailwayManagementService],
})
export class EmployeeRailwayManagementModule {}
