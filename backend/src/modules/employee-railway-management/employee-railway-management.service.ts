import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  isRelevantShift,
  normalizeScheduleCode,
} from '../../shared/utils/utils';

import {
  EProfessionCode,
  EScheduleCode,
  EWorkshopCode,
} from '../../shared/enums/enums';

import {
  IEmployeeRailway,
  IProfile,
  ISuccess,
} from '../../shared/interfaces/api.interface';

import { CreateEmployeeRailwayDto } from './dto/create-railway-product.dto';

import { EmployeeRailwayRepository } from '../employee-railway/employee-railway.repository';

import { EmployeeService } from '../employee/employee.service';
import { ScheduleService } from '../schedule/schedule.service';
import { ShiftService } from '../shift/shift.service';
import { TeamService } from '../team/team.service';
import { WorkshopService } from '../workshop/workshop.service';
import { EmployeeRailwayService } from '../employee-railway/employee-railway.service';

@Injectable()
export class EmployeeRailwayManagementService {
  constructor(
    private readonly employeeRailwayRepository: EmployeeRailwayRepository,
    private readonly employeeRailwayService: EmployeeRailwayService,
    private readonly employeeService: EmployeeService,
    private readonly scheduleService: ScheduleService,
    private readonly shiftService: ShiftService,
    private readonly teamService: TeamService,
    private readonly workshopService: WorkshopService,
  ) {}

  async createEmployeeRailway(
    dto: CreateEmployeeRailwayDto,
    profile: IProfile,
  ): Promise<ISuccess> {
    // Получаем данные сотрудника, который сделал запрос
    const { employeeId, workshopCode, teamNumber, scheduleCode } = profile;

    // Проверяем дубликат в базе данных
    await this.employeeRailwayService.hasEmployeeRailwayDuplicate(
      dto.railwayNumber,
    );

    // ВАЖНО! Не работает метод потому, что штабелировщик только график 2-А
    // Приводим код графика к каноническому виду («2» → «2-А»)
    // const normalizedScheduleCode = normalizeScheduleCode(
    //   scheduleCode as EScheduleCode,
    // );

    // Получаем связянные сущности
    const [workshop, team, schedule, employee] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
      this.teamService.getTeamByNumber(teamNumber),
      this.scheduleService.getScheduleByCode(scheduleCode),
      this.employeeService.getEntityById(employeeId),
    ]);

    // Получаем последнюю сохраненную смену в бд
    const shift = await this.shiftService.getLastShiftWithEmployeeRailways(
      workshop.id,
      team.id,
      schedule.id,
    );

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
    });

    return {
      message: 'Продукция сотрудника создана успешно',
    };
  }

  // ManualInput Page
  async getEmployeeRailways(profile: IProfile): Promise<IEmployeeRailway[]> {
    // Получаем данные сотрудника, который сделал запрос
    const { employeeId, workshopCode, teamNumber, scheduleCode } = profile;

    // Приводим код графика к каноническому виду («2» → «2-А»)
    const normalizedScheduleCode = normalizeScheduleCode(
      scheduleCode as EScheduleCode,
    );

    // Получаем связянные сущности
    const [workshop, team, schedule] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
      this.teamService.getTeamByNumber(teamNumber),
      this.scheduleService.getScheduleByCode(normalizedScheduleCode),
    ]);

    // Получаем последнюю сохраненную смену в бд
    const shift = await this.shiftService.getLastShiftWithEmployeeProducts(
      workshop.id,
      team.id,
      schedule.id,
    );

    // Находим смену сотрудника
    const employeeShift = shift.employeeShifts.find(
      (item) => item.employee.id === employeeId,
    );

    if (!employeeShift) {
      throw new NotFoundException(
        `Смена сотрудника с ID сотрудника  ${employeeId} не найдена`,
      );
    }

    // Проверяем последнюю смену на актуальность
    // Если смена старая или работника нет на работе, то выходим из метода
    if (
      !isRelevantShift(shift.date, shift.shiftCode) ||
      !employeeShift.workplace
    ) {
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

  // отчет для бригадира в excel
  // async getEmployeeProductsReport(
  //   shiftDate: Date,
  //   shiftCode: number,
  //   teamNumber: number,
  // ): Promise<IEmployeeProductReport[]> {
  //   const workshopCode = EWorkshopCode.W_LPC11;
  //   const workshop = await this.workshopService.getWorkshopByCode(workshopCode);

  //   const employeeProducts =
  //     await this.employeeProductRepository.findAllByShiftParams(
  //       workshop.id,
  //       shiftDate,
  //       shiftCode,
  //       teamNumber,
  //     );

  //   if (employeeProducts.length === 0) {
  //     throw new NotFoundException('Смена не найдена');
  //   }

  //   return employeeProducts.map((product) => ({
  //     personalNumber:
  //       product.employeeShift.shiftProfession.professionCode ===
  //       EProfessionCode.PACKER
  //         ? product.employee.personalNumber
  //         : null,
  //     heatNumber: product.heatNumber,
  //     partyNumber: product.partyNumber,
  //     productNumber: product.productNumber,
  //     actionCode: product.actionType.actionCode,
  //     actionName: product.actionType.name.toLowerCase(),
  //   }));
  // }
}
