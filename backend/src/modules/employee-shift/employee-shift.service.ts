import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  IEmployeeProductShiftDetail,
  ISuccess,
} from '../../shared/interfaces/api.interface';
import { EmployeeShiftRepository } from './employee-shift.repository';
import { EmployeeShift } from './entities/employee-shift.entity';

@Injectable()
export class EmployeeShiftService {
  constructor(
    private readonly employeeShiftRepository: EmployeeShiftRepository,
  ) {}

  async getEmployeeShiftById(id: string): Promise<EmployeeShift> {
    const employeeShift = await this.employeeShiftRepository.findById(id);

    if (!employeeShift) {
      throw new NotFoundException(`Смена сотрудника с ID ${id} не найдена`);
    }

    return employeeShift;
  }

  // EmployeeProductShift Page: смена работника со всей продукцией и вагонами
  async getEmployeeProductShift(
    shiftId: string,
    employeeId: string,
  ): Promise<IEmployeeProductShiftDetail> {
    const employeeShift =
      await this.employeeShiftRepository.findByShiftAndEmployee(
        shiftId,
        employeeId,
      );

    if (!employeeShift) {
      throw new NotFoundException('Смена работника не найдена');
    }

    return {
      shiftDate: employeeShift.shift.date,
      shiftCode: employeeShift.shift.shiftCode,
      teamNumber: employeeShift.shift.team.teamNumber,
      products: employeeShift.employeeProducts.map((product) => ({
        id: product.id,
        actionCode: product.actionType.actionCode,
        heatNumber: product.heatNumber,
        partyNumber: product.partyNumber,
        productNumber: product.productNumber,
        workplaceName: product.workplace.name,
      })),
      railways: employeeShift.employeeRailways.map((railway) => ({
        id: railway.id,
        workplaceName: railway.workplace.name,
        railwayNumber: railway.railwayNumber,
      })),
    };
  }

  async deleteEmployeeShift(id: string): Promise<ISuccess> {
    const result = await this.employeeShiftRepository.deleteById(id);

    if (result.affected === 0) {
      throw new NotFoundException(
        `Смена сотрудника с ID ${id} не найдена (уже удалена)`,
      );
    }

    return { message: 'Смена сотрудника успешно удалена' };
  }

  async existsByShiftAndEmployee(
    shiftId: string,
    employeeId: string,
  ): Promise<void> {
    const count = await this.employeeShiftRepository.countByShiftAndEmployee(
      shiftId,
      employeeId,
    );

    if (count > 0) {
      throw new ConflictException('Работник уже добавлен');
    }
  }
}
