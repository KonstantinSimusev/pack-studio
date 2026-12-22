import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';

import { AuthGuard } from '../auth/guards/auth.guard';

import { ShiftIdDto } from './dto/shift-id.dto';
import {
  IArchiveShifts,
  IProfile,
  IShift,
} from '../../shared/interfaces/api.interface';

import { ShiftService } from './shift.service';

@Controller('shifts')
export class ShiftController {
  constructor(private readonly shiftService: ShiftService) {}

  // Archive Page: смены работника за прошлый и текущий месяц
  // ВАЖНО: объявлен выше ':id', иначе Express сопоставит /archive с :id
  @Get('archive')
  @UseGuards(AuthGuard)
  async getArchiveShifts(
    @Req() req: Request & { profile: IProfile },
  ): Promise<IArchiveShifts> {
    return this.shiftService.getArchiveShifts(req.profile.employeeId);
  }

  // Shift Page
  @Get(':id')
  @UseGuards(AuthGuard)
  async getShiftById(@Param() dto: ShiftIdDto): Promise<IShift> {
    return this.shiftService.getShiftById(dto.id);
  }
}
