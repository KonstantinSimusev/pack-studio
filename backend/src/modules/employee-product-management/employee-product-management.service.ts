import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  getActionsByReportType,
  getAreasTypeByReportType,
  toShortWorkplaceName,
} from '../../shared/utils/utils';

import {
  EActionCode,
  EProfessionCode,
  EReportTypeCode,
  EWorkplaceCode,
  EWorkshopCode,
} from '../../shared/enums/enums';

import {
  IEmployeeProduct,
  IEmployeeProductReport,
  IProductsReportSheets,
  IProfile,
  IReportChart,
  ISuccess,
} from '../../shared/interfaces/api.interface';

import { CreateEmployeeProductDto } from './dto/create-employee-product.dto';

import { EmployeeProduct } from '../employee-product/entities/employee-product.entity';

import { EmployeeProductRepository } from '../employee-product/employee-product.repository';
import { EmployeeShiftRepository } from '../employee-shift/employee-shift.repository';
import { ReportAreaRepository } from '../report-area/report-area.repository';

import { ActionTypeService } from '../action-type/action-type.service';
import { EmployeeProductService } from '../employee-product/employee-product.service';
import { EmployeeService } from '../employee/employee.service';
import { ShiftService } from '../shift/shift.service';
import { WorkplaceService } from '../work-place/work-place.service';
import { WorkshopService } from '../workshop/workshop.service';

@Injectable()
export class EmployeeProductManagementService {
  constructor(
    private readonly employeeProductRepository: EmployeeProductRepository,
    private readonly employeeShiftRepository: EmployeeShiftRepository,
    private readonly reportAreaRepository: ReportAreaRepository,
    private readonly actionTypeService: ActionTypeService,
    private readonly employeeProductService: EmployeeProductService,
    private readonly employeeService: EmployeeService,
    private readonly shiftService: ShiftService,
    private readonly workplaceService: WorkplaceService,
    private readonly workshopService: WorkshopService,
  ) {}

  async createEmployeeProduct(
    dto: CreateEmployeeProductDto,
    profile: IProfile,
  ): Promise<ISuccess> {
    // Получаем данные сотрудника, который сделал запрос
    const { employeeId, workshopCode, professionCode } = profile;

    // Проверяем дубликат в базе данных
    await this.employeeProductService.hasEmployeeProductDuplicate(
      dto.actionCode,
      dto.heatNumber,
      dto.partyNumber,
      dto.productNumber,
    );

    // Проверяем рабочее место: МП разрешена только на 1 очереди
    await this.assertInsidePackWorkplace(employeeId, dto.actionCode);

    // Получаем связянные сущности
    const [workshop, actionType, employee] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
      this.actionTypeService.getActionTypeByCode(dto.actionCode),
      this.employeeService.getEntityById(employeeId),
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

    // Для продукции рабочее место обязательно — без него сохранять нельзя
    if (!employeeShift.workplace) {
      throw new ConflictException(
        `Сотруднику с ID ${employeeId} не назначено рабочее место`,
      );
    }

    const workplace = await this.workplaceService.getWorkplace(
      employeeShift.workplace.name,
      workshopCode,
      professionCode,
    );

    // Создаем продукцию сотрудника
    await this.employeeProductRepository.create({
      heatNumber: dto.heatNumber,
      partyNumber: dto.partyNumber,
      productNumber: dto.productNumber,
      actionType,
      employeeShift,
      employee,
      workplace,
    });

    return {
      message: 'Продукция сотрудника создана успешно',
    };
  }

  // Pages: Scan, ManualInput
  async getEmployeeProducts(profile: IProfile): Promise<IEmployeeProduct[]> {
    // Получаем данные сотрудника, который сделал запрос
    const { employeeId, workshopCode } = profile;

    // Получаем связянные сущности
    const [workshop] = await Promise.all([
      this.workshopService.getWorkshopByCode(workshopCode),
    ]);

    // Получаем активную смену на данный момент врмени
    const shift = await this.shiftService.getActiveShift(workshop.id);

    // Находим смену сотрудника
    const employeeShift = shift.employeeShifts.find(
      (item) =>
        item.employee.id === employeeId &&
        item.shiftProfession.professionCode === profile.professionCode,
    );

    // Проверяем последнюю смену на актуальность
    // если смена старая
    // или работника нет на работе
    // или профессия не из списка (кто сканирует)
    // выходим из метода
    if (
      !employeeShift ||
      !employeeShift.workplace ||
      ![
        EProfessionCode.LEAD_OPERATOR,
        EProfessionCode.OPERATOR,
        EProfessionCode.PACKER,
        EProfessionCode.STACKER,
      ].includes(
        employeeShift.shiftProfession.professionCode as EProfessionCode,
      )
    ) {
      throw new ConflictException('Доступ закрыт');
    }

    const employeeProducts =
      await this.employeeProductRepository.findAllByEmployeeShiftId(
        employeeShift.id,
      );

    // Действия, разрешённые текущей профессии из профиля
    const allowedActions =
      this.PROFESSION_ALLOWED_ACTIONS[
        profile.professionCode as EProfessionCode
      ] ?? [];

    // Оставляем только продукты с допустимыми действиями
    const filteredProducts = employeeProducts.filter((product) =>
      allowedActions.includes(product.actionType.actionCode as EActionCode),
    );

    return filteredProducts.map((product) => ({
      id: product.id,
      actionCode: product.actionType.actionCode,
      heatNumber: product.heatNumber,
      partyNumber: product.partyNumber,
      productNumber: product.productNumber,
      workplaceName: product.workplace.name,
    }));
  }

  // Отчет для бригадира в excel: раскладка рулонов по листам
  async getEmployeeProductsReport(
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
  ): Promise<IProductsReportSheets> {
    const workshopCode = EWorkshopCode.W_LPC11;
    const workshop = await this.workshopService.getWorkshopByCode(workshopCode);

    const employeeProducts =
      await this.employeeProductRepository.findAllByShiftParams(
        workshop.id,
        shiftDate,
        shiftCode,
        teamNumber,
      );

    if (employeeProducts.length === 0) {
      return { lur: [], packing: [], repack: [], pallet: [], bagCase: [] };
    }

    const mapProduct = (product: EmployeeProduct): IEmployeeProductReport => ({
      personalNumber: product.employee.personalNumber,
      heatNumber: product.heatNumber,
      partyNumber: product.partyNumber,
      productNumber: product.productNumber,
      actionCode: product.actionType.actionCode,
      actionName: product.actionType.name.toLowerCase(),
      workplaceName: product.workplace.name.toLowerCase(),
    });

    const products = employeeProducts.map(mapProduct);

    const isPackAction = (actionCode: string): boolean =>
      actionCode === EActionCode.OUTSIDE_PACK ||
      actionCode === EActionCode.INSIDE_PACK;

    return {
      // ЛУР: упаковочные действия на рабочем месте ЛУР
      lur: products.filter(
        (p) => isPackAction(p.actionCode) && p.workplaceName.includes('лур'),
      ),
      // Упаковка: остальные упаковочные действия (МП + ТП)
      packing: products.filter(
        (p) => isPackAction(p.actionCode) && !p.workplaceName.includes('лур'),
      ),
      repack: products.filter((p) => p.actionCode === EActionCode.REPACK),
      pallet: products.filter((p) => p.actionCode === EActionCode.FIX_PALLET),
      bagCase: products.filter((p) => p.actionCode === EActionCode.BAG_CASE),
    };
  }

  // Team Shift Page — универсальный график по действию (упаковка, переупаковка и т. д.)
  async buildActionChartForShift(
    workshopId: string,
    shiftDate: Date,
    shiftCode: number,
    teamNumber: number,
    reportTypeCode: EReportTypeCode,
  ): Promise<IReportChart[]> {
    // ВАЖНО!!! При масштабировании нужна логика поиска цеха
    // Сейчас хардкор

    // 1. Справочник участков из БД
    const areas = await this.reportAreaRepository.findAreasByWorkshopAndType(
      EWorkshopCode.W_LPC11,
      getAreasTypeByReportType(reportTypeCode),
    );

    // 2. Действия продукции, из которых считается этот тип рапорта
    const actionCodes = getActionsByReportType(reportTypeCode);

    // 3. Продукция: по одному запросу на каждое действие, результаты складываем
    const products: EmployeeProduct[] = [];

    for (const actionCode of actionCodes) {
      const byAction =
        await this.employeeProductRepository.findAllProductsByShift(
          workshopId,
          shiftDate,
          shiftCode,
          teamNumber,
          actionCode,
        );

      products.push(...byAction);
    }

    const byWorkplace = new Map<string, number>();

    for (const product of products) {
      const name = toShortWorkplaceName(
        product.workplace.name,
        product.actionType.actionCode as EActionCode,
      );
      byWorkplace.set(name, (byWorkplace.get(name) || 0) + 1);
    }

    // 4. Перебираем участки: есть продукция — count, нет — 0
    return areas.map((area) => ({
      id: area.id,
      title: area.shortName,
      count: byWorkplace.get(area.name) ?? 0,
    }));
  }

  // Межцеховая передача возможна только на 1 очереди (СТАН-2000)
  private async assertInsidePackWorkplace(
    employeeId: string,
    actionCode: string,
  ): Promise<void> {
    // Для остальных действий проверка не нужна
    if (actionCode !== EActionCode.INSIDE_PACK) {
      return;
    }

    // Рабочее место, где доступна межцеховая передача
    const INSIDE_PACK_WORKPLACE_NAME = EWorkplaceCode.OCH_1;

    const lastShift =
      await this.employeeShiftRepository.findLastByEmployeeId(employeeId);

    // Нет смены или смена без рабочего места — МП тоже нельзя
    if (lastShift?.workplace?.name !== INSIDE_PACK_WORKPLACE_NAME) {
      throw new ConflictException('МП только на 1 оч');
    }
  }

  // Карта: какие действия доступны каждой профессии
  private readonly PROFESSION_ALLOWED_ACTIONS: Partial<
    Record<EProfessionCode, EActionCode[]>
  > = {
    [EProfessionCode.LEAD_OPERATOR]: [EActionCode.OUTSIDE_PACK],
    [EProfessionCode.OPERATOR]: [EActionCode.OUTSIDE_PACK],
    [EProfessionCode.PACKER]: [
      EActionCode.OUTSIDE_PACK,
      EActionCode.INSIDE_PACK,
      EActionCode.REPACK,
      EActionCode.FIX_PALLET,
    ],
    [EProfessionCode.STACKER]: [EActionCode.BAG_CASE, EActionCode.FIX_RAILWAY],
  };
}
