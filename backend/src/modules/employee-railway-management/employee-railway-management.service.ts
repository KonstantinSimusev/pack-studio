import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { EProfessionCode } from '../../shared/enums/enums';

import {
  IEmployeeRailway,
  IProfile,
  ISuccess,
} from '../../shared/interfaces/api.interface';

import { CreateEmployeeRailwayDto } from './dto/create-railway-product.dto';

import { EmployeeRailwayRepository } from '../employee-railway/employee-railway.repository';

import { EmployeeRailwayService } from '../employee-railway/employee-railway.service';
import { EmployeeService } from '../employee/employee.service';
import { ShiftService } from '../shift/shift.service';
import { WorkplaceService } from '../work-place/work-place.service';
import { WorkshopService } from '../workshop/workshop.service';

@Injectable()
export class EmployeeRailwayManagementService {
  constructor(
    private readonly employeeRailwayRepository: EmployeeRailwayRepository,
    private readonly employeeRailwayService: EmployeeRailwayService,
    private readonly employeeService: EmployeeService,
    private readonly shiftService: ShiftService,
    private readonly workplaceService: WorkplaceService,
    private readonly workshopService: WorkshopService,
  ) {}

  async createEmployeeRailway(
    dto: CreateEmployeeRailwayDto,
    profile: IProfile,
  ): Promise<ISuccess> {
    // Получаем данные сотрудника, который сделал запрос
    const { employeeId, workshopCode, professionCode } = profile;

    // Проверяем дубликат в базе данных
    await this.employeeRailwayService.hasEmployeeRailwayDuplicate(
      dto.railwayNumber,
    );

    // Получаем связянные сущности
    const [workshop, employee, workplace] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
      this.employeeService.getEntityById(employeeId),
      this.workplaceService.getWorkplace(
        dto.workplaceName,
        workshopCode,
        professionCode,
      ),
    ]);

    // Получаем активную смену на данный момент врмени
    const shift = await this.shiftService.getActiveShift(workshop.id);

    // Находим смену сотрудника
    const employeeShift = shift.employeeShifts.find(
      (item) => item.employee.id === employeeId,
    );

    if (!employeeShift) {
      throw new NotFoundException(
        `Смена сотрудника с ID сотрудника  ${employeeId} не найдена`,
      );
    }

    // Создаем продукцию сотрудника
    await this.employeeRailwayRepository.create({
      railwayNumber: dto.railwayNumber,
      employeeShift,
      employee,
      workplace,
    });

    return {
      message: 'Продукция сотрудника создана успешно',
    };
  }

  // ManualInput Page
  async getEmployeeRailways(profile: IProfile): Promise<IEmployeeRailway[]> {
    // Получаем данные сотрудника, который сделал запрос
    const { employeeId, workshopCode, professionCode } = profile;

    if (professionCode !== EProfessionCode.STACKER) {
      return [];
    }

    // Получаем связянные сущности
    const [workshop] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
    ]);

    // Получаем активную смену на данный момент врмени
    const shift = await this.shiftService.getActiveShift(workshop.id);

    // Находим смену сотрудника
    const employeeShift = shift.employeeShifts.find(
      (item) => item.employee.id === employeeId,
    );

    // Проверяем смену на актуальность
    // Если смена старая или работника нет на работе, то выходим из метода
    if (!employeeShift || !employeeShift.workplace) {
      throw new ConflictException('Доступ закрыт');
    }

    const employeeRailways =
      await this.employeeRailwayRepository.findAllByEmployeeShiftId(
        employeeShift.id,
      );

    return employeeRailways.map((railway) => ({
      id: railway.id,
      railwayNumber: railway.railwayNumber,
    }));
  }
}
