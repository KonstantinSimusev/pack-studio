import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ISuccess } from '../../shared/interfaces/api.interface';
import { EmployeeRailwayRepository } from './employee-railway.repository';

@Injectable()
export class EmployeeRailwayService {
  constructor(
    private readonly employeeRailwayRepository: EmployeeRailwayRepository,
  ) {}

  async hasEmployeeRailwayDuplicate(railwayNumber: number): Promise<void> {
    const railways =
      await this.employeeRailwayRepository.findAllByNumbers(railwayNumber);

    // Блокируем только повтор того же самого действия
    const hasDuplicate = railways.some(
      (railway) => railway.railwayNumber === railwayNumber,
    );

    if (hasDuplicate) {
      throw new ConflictException('Вагон уже сохранён');
    }
  }

  // 4. CRUD: Delete
  async deleteEmployeeRailway(id: string): Promise<ISuccess> {
    const result = await this.employeeRailwayRepository.delete(id);

    if (!result.affected) {
      throw new NotFoundException('Вагон не найден');
    }

    return { message: 'Вагон успешно удален' };
  }
}
