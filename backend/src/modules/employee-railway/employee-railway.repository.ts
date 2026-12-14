import { DeepPartial, DeleteResult, IsNull, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EmployeeRailway } from './entities/employee-railway.entity';

@Injectable()
export class EmployeeRailwayRepository {
  constructor(
    @InjectRepository(EmployeeRailway)
    private readonly employeeRailwayRepository: Repository<EmployeeRailway>,
  ) {}

  // 1. CRUD: Create
  async create(data: Partial<EmployeeRailway>): Promise<EmployeeRailway> {
    const employeeRailway = this.employeeRailwayRepository.create(data);
    return this.employeeRailwayRepository.save(employeeRailway);
  }

  // 2. CRUD: Read (общие методы поиска)
  // ManualInput
  async findAllByNumbers(railwayNumber: number): Promise<EmployeeRailway[]> {
    return this.employeeRailwayRepository.find({
      where: { railwayNumber },
    });
  }

  // Pages: Scan, ManualInput
  // Все вагоны смены сотрудника — с рабочим местом для вывода
  async findAllByEmployeeShiftId(
    employeeShiftId: string,
  ): Promise<EmployeeRailway[]> {
    return this.employeeRailwayRepository.find({
      where: {
        employeeShift: { id: employeeShiftId },
      },
      relations: ['workplace'],
      order: { createdAt: 'DESC' }, // свежие вагоны сверху — удобно для ручного ввода
    });
  }

  async findForShipmentReport(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<EmployeeRailway[]> {
    return this.employeeRailwayRepository.find({
      where: {
        employeeShift: {
          shift: {
            workshop: { id: workshopId },
            date: shiftDate,
            shiftCode,
            team: { teamNumber },
          },
        },
      },
      relations: ['workplace'],
    });
  }

  // Отчет для бригадира: все вагоны смены за дату, код смены и бригаду
  async findAllByShift(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<EmployeeRailway[]> {
    return this.employeeRailwayRepository.find({
      where: {
        employeeShift: {
          shift: {
            workshop: { id: workshopId },
            date: shiftDate,
            shiftCode,
            team: { teamNumber },
          },
        },
      },
      relations: [
        'employee',
        'employeeShift',
        'employeeShift.employee',
        'employeeShift.shiftProfession',
      ],
      order: {
        railwayNumber: 'ASC',
      },
    });
  }

  // 4. CRUD: Delete
  async delete(id: string): Promise<DeleteResult> {
    return this.employeeRailwayRepository.delete(id);
  }
}
