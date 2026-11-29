import { Body, Controller, Post, Put, Req, UseGuards } from '@nestjs/common';

import { Request } from 'express';

import { IProfile, ISuccess } from '../../shared/interfaces/api.interface';
import { CreateEmployeeShiftDto } from './dto/create-employee-shift.dto';

import { AuthGuard } from '../auth/guards/auth.guard';
import { EmployeeShiftManagementService } from './employee-shift-management.service';
import { UpdateEmployeeShiftDto } from './dto/update-employee-shift.dto';

@Controller('employee-shift-management')
export class EmployeeShiftManagementController {
  constructor(
    private readonly employeeShiftManagementService: EmployeeShiftManagementService,
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  async createEmployeeShiftByPersonalNumber(
    @Body() dto: CreateEmployeeShiftDto,
  ): Promise<ISuccess> {
    return this.employeeShiftManagementService.createByPersonalNumber(dto);
  }

  @Put()
  @UseGuards(AuthGuard)
  async updateEmployeeShift(
    @Body() dto: UpdateEmployeeShiftDto,
    @Req() req: Request & { profile: IProfile },
  ): Promise<ISuccess> {
    return this.employeeShiftManagementService.updateEmployeeShift(
      dto,
      req.profile,
    );
  }
}
