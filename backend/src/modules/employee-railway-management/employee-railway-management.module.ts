import { Module } from '@nestjs/common';

import { EmployeeModule } from '../employee/employee.module';
import { EmployeeRailwayModule } from '../employee-railway/employee-railway.module';
import { ReportAreaModule } from '../report-area/report-area.module';
import { ShiftModule } from '../shift/shift.module';
import { WorkplaceModule } from '../work-place/work-place.module';
import { WorkshopModule } from '../workshop/workshop.module';

import { EmployeeRailwayManagementController } from './employee-railway-management.controller';
import { EmployeeRailwayManagementService } from './employee-railway-management.service';

@Module({
  imports: [
    EmployeeModule,
    EmployeeRailwayModule,
    ReportAreaModule,
    ShiftModule,
    WorkplaceModule,
    WorkshopModule,
  ],
  controllers: [EmployeeRailwayManagementController],
  providers: [EmployeeRailwayManagementService],
  exports: [EmployeeRailwayManagementService],
})
export class EmployeeRailwayManagementModule {}
