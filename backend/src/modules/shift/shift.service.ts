import { Injectable, NotFoundException } from '@nestjs/common';

import { getActiveShift, hasManager } from '../../shared/utils/utils';
import {
  EActionCode,
  EAttendanceCode,
  EReportTypeCode,
  EWorkplaceCode,
} from '../../shared/enums/enums';

import {
  IEmployeeShift,
  IReportData,
  IShift,
  IReportSection,
  IReportSectionRow,
  IArchiveShifts,
  IEmployeeProductShift,
  IMonthShifts,
  IProfile,
} from '../../shared/interfaces/api.interface';

import { EmployeeShift } from '../employee-shift/entities/employee-shift.entity';
import { Shift } from './entities/shift.entity';

import { ShiftRepository } from './shift.repository';

@Injectable()
export class ShiftService {
  constructor(private readonly shiftRepository: ShiftRepository) {}

  // Метод для внутренней логики в сервисе
  async getEntityById(id: string): Promise<Shift> {
    const shift = await this.shiftRepository.findEntityById(id);

    if (!shift) {
      throw new NotFoundException(`Смена с ID ${id} не найдена`);
    }

    return shift;
  }

  // Timesheet Page
  async getLastShiftWithEmployeeShifts(
    workshopId: string,
    teamId: string,
    scheduleId: string,
  ): Promise<Shift> {
    const shift = await this.shiftRepository.findLastWithEmployeeShifts(
      workshopId,
      teamId,
      scheduleId,
    );

    if (!shift) {
      throw new NotFoundException('Смена не найдена');
    }

    return shift;
  }

  // Shift Page
  async getShiftById(id: string): Promise<IShift> {
    const shift = await this.shiftRepository.findById(id);

    if (!shift) {
      throw new NotFoundException(`Смена с ID ${id} не найдена`);
    }

    return this.mapToIShift(shift);
  }

  // Pages: Production, Shipment, Pack
  async getLastShiftWithReports(
    workshopId: string,
    teamId: string,
    scheduleId: string,
  ): Promise<Shift | null> {
    const shift = await this.shiftRepository.findLastWithReports(
      workshopId,
      teamId,
      scheduleId,
    );

    if (!shift) {
      throw new NotFoundException('Смена не найдена');
    }

    return shift;
  }

  // Home Page
  async getLastShiftAbsentEmployees(
    workshopId: string,
    teamId: string,
    scheduleId: string,
  ): Promise<Shift | null> {
    const shift = await this.shiftRepository.findLastWithAbsentEmployees(
      workshopId,
      teamId,
      scheduleId,
    );

    if (!shift) {
      return null; // смены нет — это состояние данных, а не ошибка (старт проекта - бд пустая)
    }

    // Оставляем только отсутствующих по болезни (код «Б»)
    shift.employeeShifts = shift.employeeShifts.filter(
      (employeeShift) =>
        employeeShift.attendanceType.attendanceCode === EAttendanceCode.B,
    );

    return shift;
  }

  // Team Shift Page
  async getLastShiftWithChartReport(
    workshopId: string,
    teamId: string,
    scheduleId: string,
  ): Promise<Shift | null> {
    const shift = await this.shiftRepository.findLastWithChartReport(
      workshopId,
      teamId,
      scheduleId,
    );

    if (!shift) {
      return null; // смены нет — это состояние данных, а не ошибка (старт проекта - бд пустая)
    }

    return shift;
  }

  // Excel Report
  async getShiftByIdWithExcelReport(shiftId: string): Promise<IReportData> {
    const shift = await this.shiftRepository.findByIdWithExcelReport(shiftId);

    if (!shift) {
      throw new NotFoundException(`Смена с id ${shiftId} не найдена`);
    }

    return this.mapShiftToReportData(shift);
  }

  // Метод для внутренней логики в сервисе
  async getActiveShift(workshopId: string): Promise<Shift> {
    const { date, shiftCode } = getActiveShift();

    const shift = await this.shiftRepository.findOneByWorkshopDateAndCode(
      workshopId,
      date,
      shiftCode,
    );

    if (!shift) {
      throw new NotFoundException('Смена не создана');
    }

    return shift;
  }

  // Типы рапортов, входящие в Excel-отчёт, в нужном порядке
  private REPORT_TYPE_ORDER: string[] = [
    EReportTypeCode.PRODUCTION, // 001_production — Производство
    EReportTypeCode.PACK, // 003_pack — Упаковка
    EReportTypeCode.SHIPMENT, // 002_shipment — Отгрузка
    EReportTypeCode.RESIDUE, // 005_residue — Остатки
  ];

  private mapShiftToReportData(shift: Shift): IReportData {
    // count по areaCode в рамках каждого типа
    const countsByType = new Map<string, Map<string, number>>();

    for (const report of shift.reports ?? []) {
      const typeCode = report.reportArea.reportType.typeCode;

      if (!this.REPORT_TYPE_ORDER.includes(typeCode)) {
        continue; // пропускаем типы, не входящие в отчёт
      }

      if (!countsByType.has(typeCode)) {
        countsByType.set(typeCode, new Map());
      }
      countsByType.get(typeCode)!.set(report.reportArea.areaCode, report.count);
    }

    // >>> ВСТАВКА 1: сразу после цикла по рапортам <<<
    // Упаковку берём из продуктов, а не из рапортов
    const packCounts = this.buildPackCounts(shift);

    // Типы, встретившиеся в рапортах, сортируем по явному порядку отчёта
    const types = [
      ...new Map(
        (shift.reports ?? [])
          .filter((rep) =>
            this.REPORT_TYPE_ORDER.includes(rep.reportArea.reportType.typeCode),
          )
          .map((rep) => [
            rep.reportArea.reportType.typeCode,
            rep.reportArea.reportType,
          ]),
      ).values(),
    ].sort(
      (a, b) =>
        this.REPORT_TYPE_ORDER.indexOf(a.typeCode) -
        this.REPORT_TYPE_ORDER.indexOf(b.typeCode),
    );

    const sections: IReportSection[] = types.map((type) => {
      const rows: IReportSectionRow[] = type.reportAreas
        .slice()
        .sort((a, b) => a.areaCode.localeCompare(b.areaCode))
        .map((area) => ({
          name: area.name,
          // >>> ВСТАВКА 2: тернарник вместо простого значения <<<
          // упаковка — из продуктов, остальные — из рапортов
          value:
            type.typeCode === EReportTypeCode.PACK
              ? (packCounts.get(area.name) ?? 0)
              : (countsByType.get(type.typeCode)?.get(area.areaCode) ?? null),
        }));

      // Сумма блока: null-прочерки в расчёт не идут
      const total = rows.reduce((sum, row) => sum + (row.value ?? 0), 0);

      return {
        title: type.name,
        unit: type.unit,
        rows,
        total,
      };
    });

    return {
      workshopName: shift.workshop.name,
      shiftDate: new Date(shift.date),
      shiftCode: shift.shiftCode,
      teamNumber: shift.team.teamNumber,
      sections,
    };
  }

  // Счётчики упаковки из таблицы продуктов за смену
  private buildPackCounts(shift: Shift): Map<string, number> {
    const counts = new Map<string, number>();

    // Продукты собраны по сменам сотрудников — берём плоский список
    for (const employeeShift of shift.employeeShifts ?? []) {
      for (const product of employeeShift.employeeProducts ?? []) {
        const actionCode = product.actionType?.actionCode ?? '';

        // Продукт без действия или переупаковка — в блок «Упаковка» не идут
        if (actionCode === '' || actionCode === EActionCode.REPACK) {
          continue;
        }

        const workplaceName = product.workplace.name;

        // только первая очередь делится на МП/ТП по действию
        const key =
          workplaceName === EWorkplaceCode.OCH_1
            ? `${workplaceName}, ${
                actionCode === EActionCode.INSIDE_PACK ? 'МП' : 'ТП'
              }`
            : workplaceName;

        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }

    return counts;
  }

  async getArchiveShifts(employeeId: string): Promise<IArchiveShifts> {
    const shifts =
      await this.shiftRepository.findAllByEmployeeForLastTwoMonths(employeeId);

    // Смена попадает в архив, только если у работника в ней была продукция или вагон;
    // заодно дедупликация по id
    const seen = new Set<string>();
    const active = shifts.filter((shift) => {
      if (seen.has(shift.id)) return false;
      seen.add(shift.id);

      return shift.employeeShifts.some(
        (es) =>
          es.employee.id === employeeId &&
          ((es.employeeProducts?.length ?? 0) > 0 ||
            (es.employeeRailways?.length ?? 0) > 0),
      );
    });

    const mapShift = (shift: Shift): IEmployeeProductShift => ({
      shiftId: shift.id,
      date: new Date(shift.date), // строка YYYY-MM-DD -> Date
      shiftCode: shift.shiftCode,
    });

    const monthNames = [
      'Январь',
      'Февраль',
      'Март',
      'Апрель',
      'Май',
      'Июнь',
      'Июль',
      'Август',
      'Сентябрь',
      'Октябрь',
      'Ноябрь',
      'Декабрь',
    ];

    // Месяцы: предыдущий и текущий, считаем от «сейчас» на сервере
    const now = new Date();
    const buildMonth = (month: number): IMonthShifts => {
      const normalized = month < 0 ? 12 + month : month; // январь: -1 -> 11 (декабрь)
      const year = month < 0 ? now.getFullYear() - 1 : now.getFullYear();
      const prefix = `${year}-${String(normalized + 1).padStart(2, '0')}`;

      return {
        monthName: `${monthNames[normalized]} ${year}`,
        shifts: active
          .filter((s) => String(s.date).startsWith(prefix))
          .map(mapShift),
      };
    };

    return {
      previousMonth: buildMonth(now.getMonth() - 1),
      currentMonth: buildMonth(now.getMonth()),
    };
  }

  async existsShift(
    date: Date,
    shiftCode: number,
    workshopId: string,
    scheduleId: string,
  ): Promise<void> {
    const count = await this.shiftRepository.countByProfile(
      date,
      shiftCode,
      workshopId,
      scheduleId,
    );

    if (count > 0) {
      throw new NotFoundException('Смена уже создана');
    }
  }

  private mapToIShift(shift: Shift): IShift {
    return {
      id: shift.id,
      date: shift.date, // формат YYYY-MM-DD
      workshopCode: shift.workshop.workshopCode,
      teamNumber: shift.team.teamNumber,
      shiftCode: shift.shiftCode,
      employeeShifts: shift.employeeShifts
        // Руководителей в списке работников не показываем:
        // это служебные записи, а не отмечаемые сотрудники
        .filter(
          (employeeShift) =>
            !hasManager(employeeShift.shiftProfession.professionCode),
        )
        .map((employeeShift) => this.mapEmployeeShift(shift, employeeShift)),
    };
  }

  private mapEmployeeShift(
    shift: Shift,
    employeeShift: EmployeeShift,
  ): IEmployeeShift {
    return {
      id: employeeShift.id,
      isReady: employeeShift.isReady,
      shiftProfessionCode: employeeShift.shiftProfession.professionCode,
      shiftProfessionName: employeeShift.shiftProfession.name,
      attendanceCode: employeeShift.attendanceType.attendanceCode,
      workplaceName: employeeShift.workplace?.name ?? null,
      employee: {
        id: employeeShift.employee.id,
        lastName: employeeShift.employee.lastName,
        firstName: employeeShift.employee.firstName,
        patronymic: employeeShift.employee.patronymic,
        personalNumber: employeeShift.employee.personalNumber,
        homeWorkshopCode: employeeShift.employee.homeWorkshop.workshopCode,
        homeTeamNumber: employeeShift.employee.homeTeam.teamNumber,
      },
    };
  }
}
