import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { IReportChart, ISuccess } from '../../shared/interfaces/api.interface';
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

  async buildShipmentChartForShift(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<IReportChart[]> {
    const railways = await this.employeeRailwayRepository.findForShipmentReport(
      workshopId,
      shiftDate,
      shiftCode,
      teamNumber,
    );

    const byWorkplace = new Map<string, number>();

    for (const rw of railways) {
      const name = rw.workplace.name;
      byWorkplace.set(name, (byWorkplace.get(name) || 0) + 1);
    }

    const shipment: IReportChart[] = [];

    for (const [name, count] of byWorkplace.entries()) {
      shipment.push({
        id: name,
        title: name,
        count,
      });
    }

    return shipment;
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
