import { Module } from '@nestjs/common';

import { EmployeeRailwayManagementModule } from '../employee-railway-management/employee-railway-management.module';
import { EmployeeProductManagementModule } from '../employee-product-management/employee-product-management.module';
import { ShiftModule } from '../shift/shift.module';

import { ExcelController } from './excel.controller';
import { ExcelService } from './excel.service';

@Module({
  imports: [
    EmployeeRailwayManagementModule,
    EmployeeProductManagementModule,
    ShiftModule,
  ],
  controllers: [ExcelController],
  providers: [ExcelService],
  exports: [],
})
export class ExcelModule {}
