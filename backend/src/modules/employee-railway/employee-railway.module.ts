import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EmployeeRailway } from './entities/employee-railway.entity';
import { EmployeeRailwayController } from './employee-railway.controller';
import { EmployeeRailwayService } from './employee-railway.service';
import { EmployeeRailwayRepository } from './employee-railway.repository';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeRailway])],
  controllers: [EmployeeRailwayController],
  providers: [EmployeeRailwayRepository, EmployeeRailwayService],
  exports: [EmployeeRailwayRepository, EmployeeRailwayService],
})
export class EmployeeRailwayModule {}
