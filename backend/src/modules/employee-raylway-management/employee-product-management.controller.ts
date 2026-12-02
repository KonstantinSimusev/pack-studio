// import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';

// import { Request } from 'express';

// import {
//   IEmployeeProduct,
//   IProfile,
//   ISuccess,
// } from '../../shared/interfaces/api.interface';
// import { AuthGuard } from '../auth/guards/auth.guard';

// import { CreateEmployeeRailwayDto } from './dto/create-railway-product.dto';
// import { EmployeeProductManagementService } from './employee-product-management.service';

// @Controller('employee-railway-management')
// export class EmployeeRailwayManagementController {
//   constructor(
//     private readonly employeeRailwayManagementService: EmployeeRailwayManagementService,
//   ) {}

//   @Post()
//   @UseGuards(AuthGuard)
//   async createEmployeeRailway(
//     @Body() dto: CreateEmployeeRailwayDto,
//     @Req() req: Request & { profile: IProfile },
//   ): Promise<ISuccess> {
//     return this.employeeRailwayManagementService.createEmployeeRailway(
//       dto,
//       req.profile,
//     );
//   }

//   // Pages: Scan, ManualInput
//   @Get()
//   @UseGuards(AuthGuard)
//   async getEmployeeProducts(
//     @Req() req: Request & { profile: IProfile },
//   ): Promise<IEmployeeProduct[]> {
//     return this.employeeProductManagementService.getEmployeeProducts(req.profile);
//   }
// }
