import * as path from 'node:path';

import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ConfigModule } from '@nestjs/config';

import { DatabaseModule } from './database/database.module';

import { GlobalAuthModule } from './global/global-auth.module';

import { EmployeeAccountModule } from './modules/employee-account/employee-account.module';
import { EmployeeManagementModule } from './modules/employee-management/employee-management.module';
import { EmployeeProductManagementModule } from './modules/employee-product-management/employee-product-management.module';
import { EmployeeProductModule } from './modules/employee-product/employee-product.module';
import { EmployeeRailwayManagementModule } from './modules/employee-raylway-management/employee-railway-management.module';
import { EmployeeRailwayModule } from './modules/employee-railway/employee-railway.module';
import { EmployeeShiftManagementModule } from './modules/employee-shift-management/employee-shift-management.module';
import { EmployeeShiftModule } from './modules/employee-shift/employee-shift.module';
import { ExcelModule } from './modules/excel/excel.module';
import { ReportModule } from './modules/report/report.module';
import { ShiftManagementModule } from './modules/shift-management/shift-management.module';
import { ShiftModule } from './modules/shift/shift.module';
import { TeamManagementModule } from './modules/team-management/team-management.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), '../.env'),
    }),
    DatabaseModule,
    GlobalAuthModule,
    EmployeeAccountModule,
    EmployeeManagementModule,
    EmployeeProductManagementModule,
    EmployeeProductModule,
    EmployeeRailwayManagementModule,
    EmployeeRailwayModule,
    EmployeeShiftManagementModule,
    EmployeeShiftModule,
    ExcelModule,
    ReportModule,
    ShiftManagementModule,
    ShiftModule,
    TeamManagementModule,
    ServeStaticModule.forRoot(
      {
        rootPath: path.join(__dirname, '..', 'dist', 'assets'),
      },
      {
        rootPath: path.join(__dirname, 'public'),
        serveStaticOptions: {
          index: false,
        },
      },
    ),
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class AppModule {}
