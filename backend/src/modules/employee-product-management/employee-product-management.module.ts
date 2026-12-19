import { Module } from '@nestjs/common';

import { ActionTypeModule } from '../action-type/action-type.module';
import { EmployeeModule } from '../employee/employee.module';
import { EmployeeProductModule } from '../employee-product/employee-product.module';
import { EmployeeShiftModule } from '../employee-shift/employee-shift.module';
import { ReportAreaModule } from '../report-area/report-area.module';
import { ShiftModule } from '../shift/shift.module';
import { WorkplaceModule } from '../work-place/work-place.module';
import { WorkshopModule } from '../workshop/workshop.module';

import { EmployeeProductManagementController } from './employee-product-management.controller';
import { EmployeeProductManagementService } from './employee-product-management.service';

@Module({
  imports: [
    ActionTypeModule,
    EmployeeModule,
    EmployeeProductModule,
    EmployeeShiftModule,
    ReportAreaModule,
    ShiftModule,
    WorkplaceModule,
    WorkshopModule,
  ],
  controllers: [EmployeeProductManagementController],
  providers: [EmployeeProductManagementService],
  exports: [EmployeeProductManagementService],
})
export class EmployeeProductManagementModule {}
