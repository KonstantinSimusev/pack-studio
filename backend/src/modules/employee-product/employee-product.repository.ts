import { DeepPartial, DeleteResult, IsNull, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EmployeeProduct } from './entities/employee-product.entity';

@Injectable()
export class EmployeeProductRepository {
  constructor(
    @InjectRepository(EmployeeProduct)
    private readonly employeeProductRepository: Repository<EmployeeProduct>,
  ) {}

  // 1. CRUD: Create
  async create(data: Partial<EmployeeProduct>): Promise<EmployeeProduct> {
    const product = this.employeeProductRepository.create(data);
    return this.employeeProductRepository.save(product);
  }

  // 2. CRUD: Read (общие методы поиска)
  // Pages: Scan, ManualInput
  async findAllByNumbers(
    heatNumber: number,
    partyNumber: number,
    productNumber: number,
  ): Promise<EmployeeProduct[]> {
    return this.employeeProductRepository.find({
      where: {
        heatNumber,
        partyNumber,
        productNumber,
      },
      relations: ['actionType'],
    });
  }

  // Pages: Scan, ManualInput
  // Все рулоны сотрудника, у которых сейчас есть связи со сменой
  async findAllByEmployeeShiftId(
    employeeShiftId: string,
  ): Promise<EmployeeProduct[]> {
    return this.employeeProductRepository.find({
      where: {
        employeeShift: { id: employeeShiftId },
      },
      relations: ['actionType', 'workplace'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Pages: Scan, ManualInput
  // Все рулоны сотрудника, у которых сейчас нет связи со сменой
  async findAllUnboundByEmployeeId(
    employeeId: string,
  ): Promise<EmployeeProduct[]> {
    return this.employeeProductRepository.find({
      where: {
        employee: { id: employeeId },
        employeeShift: IsNull(),
      },
      relations: ['actionType'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Отчет для бригадира: все рулоны смены за дату, код смены и бригаду
  async findAllByShiftParams(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<EmployeeProduct[]> {
    return this.employeeProductRepository.find({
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
        'actionType',
        'employee',
        'employeeShift',
        'employeeShift.employee',
        'employeeShift.shiftProfession',
      ],
      order: {
        heatNumber: 'ASC', // Плавка
        partyNumber: 'ASC', // Партия
        productNumber: 'ASC', // № рулона
      },
    });
  }

  // Все рулоны смены всех работников — с рабочими местами (для графиков и подсчётов)
  async findAllProductsByShift(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
    actionCode: string,
  ): Promise<EmployeeProduct[]> {
    return this.employeeProductRepository.find({
      where: {
        actionType: { actionCode },
        employeeShift: {
          shift: {
            workshop: { id: workshopId },
            date: shiftDate,
            shiftCode,
            team: { teamNumber },
          },
        },
      },
      relations: ['actionType', 'workplace'],
    });
  }

  // 3. CRUD: Update
  // Pages: Scan, ManualInput
  async save(
    employeeProduct: DeepPartial<EmployeeProduct>, // DeepPartial - делает необязательными поля на любой глубине, включая связи
  ): Promise<EmployeeProduct> {
    return this.employeeProductRepository.save(employeeProduct);
  }

  // 4. CRUD: Delete
  async delete(id: string): Promise<DeleteResult> {
    return this.employeeProductRepository.delete(id);
  }
}
