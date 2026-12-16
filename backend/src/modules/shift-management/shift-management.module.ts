import { Module } from '@nestjs/common';

import { AttendanceTypeModule } from '../attendance-type/attendance-type.module';
import { EmployeeManagementModule } from '../employee-management/employee-management.module';
import { EmployeeModule } from '../employee/employee.module';
import { EmployeeProductManagementModule } from '../employee-product-management/employee-product-management.module';
import { EmployeeRailwayManagementModule } from '../employee-railway-management/employee-railway-management.module';
import { EmployeeShiftManagementModule } from '../employee-shift-management/employee-shift-management.module';
import { EmployeeShiftModule } from '../employee-shift/employee-shift.module';
import { ProfessionModule } from '../profession/profession.module';
import { ReportAreaModule } from '../report-area/report-area.module';
import { ReportModule } from '../report/report.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { ShiftModule } from '../shift/shift.module';
import { TeamModule } from '../team/team.module';
import { WorkshopModule } from '../workshop/workshop.module';

import { ShiftManagementController } from './shift-management.controller';
import { ShiftManagementService } from './shift-management.service';

@Module({
  imports: [
    AttendanceTypeModule,
    EmployeeManagementModule,
    EmployeeModule,
    EmployeeProductManagementModule,
    EmployeeRailwayManagementModule,
    EmployeeShiftManagementModule,
    EmployeeShiftModule,
    ProfessionModule,
    ReportModule,
    ReportAreaModule,
    ScheduleModule,
    ShiftModule,
    TeamModule,
    WorkshopModule,
  ],
  controllers: [ShiftManagementController],
  providers: [ShiftManagementService],
  exports: [ShiftManagementService],
})
export class ShiftManagementModule {}
