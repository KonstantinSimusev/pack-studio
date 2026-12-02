import { Controller, Delete, Param, UseGuards } from '@nestjs/common';

import { ISuccess } from '../../shared/interfaces/api.interface';
import { AuthGuard } from '../auth/guards/auth.guard';

import { EmployeeRailwayIdDto } from './dto/employee-railway-id.dto';
import { EmployeeRailwayService } from './employee-railway.service';

@Controller('employee-railway')
export class EmployeeRailwayController {
  constructor(
    private readonly employeeRailwayService: EmployeeRailwayService,
  ) {}

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteEmployeeRailway(
    @Param() dto: EmployeeRailwayIdDto,
  ): Promise<ISuccess> {
    return this.employeeRailwayService.deleteEmployeeRailway(dto.id);
  }
}
