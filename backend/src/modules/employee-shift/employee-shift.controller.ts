import { Controller, Delete, Get, Param, Req, UseGuards } from '@nestjs/common';

import {
  IEmployeeProductShiftDetail,
  IProfile,
  ISuccess,
} from '../../shared/interfaces/api.interface';
import { AuthGuard } from '../auth/guards/auth.guard';

import { EmployeeShiftIdDto } from './dto/employee-shift-id.dto';

import { EmployeeShiftService } from './employee-shift.service';

@Controller('employee-shift')
export class EmployeeShiftController {
  constructor(private readonly employeeShiftService: EmployeeShiftService) {}

  // EmployeeProductShift Page: смена работника по id смены —
  // продукция и вагоны за смену
  @Get(':id')
  @UseGuards(AuthGuard)
  async getEmployeeProductShift(
    @Param() dto: EmployeeShiftIdDto,
    @Req() req: Request & { profile: IProfile },
  ): Promise<IEmployeeProductShiftDetail> {
    return this.employeeShiftService.getEmployeeProductShift(
      dto.id,
      req.profile.employeeId,
    );
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteEmployeeShift(
    @Param() dto: EmployeeShiftIdDto,
  ): Promise<ISuccess> {
    return this.employeeShiftService.deleteEmployeeShift(dto.id);
  }
}
