import { Module } from '@nestjs/common';

import { AssignmentModule } from '../assignment/assignment.module';
import { AttendanceTypeModule } from '../attendance-type/attendance-type.module';
import { EmployeeModule } from '../employee/employee.module';
import { EmployeeProductModule } from '../employee-product/employee-product.module';
import { EmployeeShiftModule } from '../employee-shift/employee-shift.module';
import { ProfessionModule } from '../profession/profession.module';
import { ShiftModule } from '../shift/shift.module';
import { WorkplaceModule } from '../work-place/work-place.module';

import { EmployeeShiftManagementController } from './employee-shift-management.controller';
import { EmployeeShiftManagementService } from './employee-shift-management.service';

@Module({
  imports: [
    AssignmentModule,
    AttendanceTypeModule,
    EmployeeModule,
    EmployeeProductModule,
    EmployeeShiftModule,
    ProfessionModule,
    ShiftModule,
    WorkplaceModule,
  ],
  controllers: [EmployeeShiftManagementController],
  providers: [EmployeeShiftManagementService],
  exports: [EmployeeShiftManagementService],
})
export class EmployeeShiftManagementModule {}
