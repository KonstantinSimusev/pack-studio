import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  EProfessionCode,
  EReportTypeCode,
  EWorkshopCode,
} from '../../shared/enums/enums';

import {
  IEmployeeRailway,
  IEmployeeRailwayReport,
  IProfile,
  IReportChart,
  ISuccess,
} from '../../shared/interfaces/api.interface';

import { CreateEmployeeRailwayDto } from './dto/create-railway-product.dto';

import { EmployeeRailwayRepository } from '../employee-railway/employee-railway.repository';
import { ReportAreaRepository } from '../report-area/report-area.repository';

import { EmployeeRailwayService } from '../employee-railway/employee-railway.service';
import { EmployeeService } from '../employee/employee.service';
import { ShiftService } from '../shift/shift.service';
import { WorkplaceService } from '../work-place/work-place.service';
import { WorkshopService } from '../workshop/workshop.service';

@Injectable()
export class EmployeeRailwayManagementService {
  constructor(
    private readonly employeeRailwayRepository: EmployeeRailwayRepository,
    private readonly reportAreaRepository: ReportAreaRepository,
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

    // Вагоны только для штабелировщиков — остальным отказ
    if (professionCode !== EProfessionCode.STACKER) {
      return [];
    }

    // Получаем связянные сущности
    const [workshop] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
    ]);

    // Получаем активную смену на данный момент врмени
    const shift = await this.shiftService.getActiveShift(workshop.id);

    // Находим смену сотрудника под его текущую профессию
    const employeeShift = shift.employeeShifts.find(
      (item) =>
        item.employee.id === employeeId &&
        item.shiftProfession.professionCode === profile.professionCode,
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
      workplaceName: railway.workplace.name,
      railwayNumber: railway.railwayNumber,
    }));
  }

  async buildShipmentChartForShift(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<IReportChart[]> {
    // ВАЖНО!!! При машатабировании нужна логика поиска цеха
    // Сейчас хардкор
    // 1. Справочник тупиков из БД (уже отсортирован по areaCode в репо)
    const shipmentAreas =
      await this.reportAreaRepository.findAreasByWorkshopAndType(
        EWorkshopCode.W_LPC11,
        EReportTypeCode.SHIPMENT,
      );

    // 2. Вагоны за смену и подсчёт по полному имени тупика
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

    // 3. Перебираем тупики: есть вагоны — count, нет — 0
    const shipment: IReportChart[] = [];

    for (const area of shipmentAreas) {
      const count = byWorkplace.get(area.name) ?? 0;

      shipment.push({
        id: area.id,
        title: area.shortName, // «Туп 6»
        count,
      });
    }

    return shipment;
  }

  // Отчет для бригадира в excel: все вагоны смены
  async getEmployeeRailwaysReport(
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<IEmployeeRailwayReport[]> {
    const workshopCode = EWorkshopCode.W_LPC11;
    const workshop = await this.workshopService.getWorkshopByCode(workshopCode);

    const employeeRailways =
      await this.employeeRailwayRepository.findAllByShiftParams(
        workshop.id,
        shiftDate,
        shiftCode,
        teamNumber,
      );

    if (employeeRailways.length === 0) {
      throw new NotFoundException('Смена не найдена');
    }

    return employeeRailways.map((railway) => ({
      personalNumber: railway.employee.personalNumber,
      railwayNumber: railway.railwayNumber,
      workplaceName: railway.workplace.name.toLowerCase(),
    }));
  }
}
