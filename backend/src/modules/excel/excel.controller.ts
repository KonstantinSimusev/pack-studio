import { Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';

import { Response } from 'express';

import { ExcelService } from './excel.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { GetExcelReportDto } from './dto/get-excel-report.dto';
import { GetEmployeeProductsDto } from './dto/get-products.dto';

@Controller('excel')
export class ExcelController {
  constructor(private readonly excelService: ExcelService) {}

  @Get('reports/:shiftId')
  @UseGuards(AuthGuard)
  async downloadShiftExcelReport(
    @Param() dto: GetExcelReportDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.excelService.downloadExcelShiftReport(dto.shiftId, res);
  }

  @Get('employee-products')
  @UseGuards(AuthGuard)
  async downloadExcelEmployeeProductsReport(
    @Query() dto: GetEmployeeProductsDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.excelService.downloadExcelEmployeeProductsReport(
      dto,
      res,
    );
  }
}
