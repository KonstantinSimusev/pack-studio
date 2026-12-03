import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';

import { Request } from 'express';

import {
  IEmployeeRailway,
  IProfile,
  ISuccess,
} from '../../shared/interfaces/api.interface';
import { AuthGuard } from '../auth/guards/auth.guard';

import { CreateEmployeeRailwayDto } from './dto/create-railway-product.dto';
import { EmployeeRailwayManagementService } from './employee-railway-management.service';

@Controller('employee-railway-management')
export class EmployeeRailwayManagementController {
  constructor(
    private readonly employeeRailwayManagementService: EmployeeRailwayManagementService,
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  async createEmployeeRailway(
    @Body() dto: CreateEmployeeRailwayDto,
    @Req() req: Request & { profile: IProfile },
  ): Promise<ISuccess> {
    return this.employeeRailwayManagementService.createEmployeeRailway(
      dto,
      req.profile,
    );
  }

  // ManualInput Page
  @Get()
  @UseGuards(AuthGuard)
  async getEmployeeRailways(
    @Req() req: Request & { profile: IProfile },
  ): Promise<IEmployeeRailway[]> {
    return this.employeeRailwayManagementService.getEmployeeRailways(
      req.profile,
    );
  }
}
