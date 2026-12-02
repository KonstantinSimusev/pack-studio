// import {
//   ConflictException,
//   Injectable,
//   NotFoundException,
// } from '@nestjs/common';

// import {
//   isRelevantShift,
//   normalizeScheduleCode,
// } from '../../shared/utils/utils';

// import {
//   EActionCode,
//   EProfessionCode,
//   EScheduleCode,
//   EWorkshopCode,
// } from '../../shared/enums/enums';

// import {
//   IEmployeeProduct,
//   IEmployeeProductReport,
//   IProfile,
//   ISuccess,
// } from '../../shared/interfaces/api.interface';

// import { CreateEmployeeProductDto } from './dto/create-railway-product.dto';

// import { EmployeeProductRepository } from '../employee-product/employee-product.repository';

// import { ActionTypeService } from '../action-type/action-type.service';
// import { EmployeeProductService } from '../employee-product/employee-product.service';
// import { EmployeeService } from '../employee/employee.service';
// import { ScheduleService } from '../schedule/schedule.service';
// import { ShiftService } from '../shift/shift.service';
// import { TeamService } from '../team/team.service';
// import { WorkshopService } from '../workshop/workshop.service';

// @Injectable()
// export class EmployeeProductManagementService {
//   constructor(
//     private readonly employeeProductRepository: EmployeeProductRepository,
//     private readonly actionTypeService: ActionTypeService,
//     private readonly employeeProductService: EmployeeProductService,
//     private readonly employeeService: EmployeeService,
//     private readonly scheduleService: ScheduleService,
//     private readonly shiftService: ShiftService,
//     private readonly teamService: TeamService,
//     private readonly workshopService: WorkshopService,
//   ) {}

//   async createEmployeeProduct(
//     dto: CreateEmployeeProductDto,
//     profile: IProfile,
//   ): Promise<ISuccess> {
//     // Получаем данные сотрудника, который сделал запрос
//     const { employeeId, workshopCode, teamNumber, scheduleCode } = profile;

//     // Проверяем дубликат в базе данных
//     await this.employeeProductService.hasEmployeeProductDuplicate(
//       dto.actionCode,
//       dto.heatNumber,
//       dto.partyNumber,
//       dto.productNumber,
//     );

//     // Приводим код графика к каноническому виду («2» → «2-А»)
//     const normalizedScheduleCode = normalizeScheduleCode(
//       scheduleCode as EScheduleCode,
//     );

//     // Получаем связянные сущности
//     const [workshop, team, schedule, actionType, employee] = await Promise.all([
//       this.workshopService.getWorkshopByCode(workshopCode),
//       this.teamService.getTeamByNumber(teamNumber),
//       this.scheduleService.getScheduleByCode(normalizedScheduleCode),
//       this.actionTypeService.getActionTypeByCode(dto.actionCode),
//       this.employeeService.getEntityById(employeeId),
//     ]);

//     // Получаем последнюю сохраненную смену в бд
//     const shift = await this.shiftService.getLastShiftWithEmployeeProducts(
//       workshop.id,
//       team.id,
//       schedule.id,
//     );

//     // Находим смену сотрудника
//     const employeeShift = shift.employeeShifts.find(
//       (item) => item.employee.id === employeeId,
//     );

//     if (!employeeShift) {
//       throw new NotFoundException(
//         `Смена сотрудника с ID сотрудника  ${employeeId} не найдена`,
//       );
//     }

//     // Создаем продукцию сотрудника
//     await this.employeeProductRepository.create({
//       heatNumber: dto.heatNumber,
//       partyNumber: dto.partyNumber,
//       productNumber: dto.productNumber,
//       actionType,
//       employeeShift,
//       employee,
//     });

//     return {
//       message: 'Продукция сотрудника создана успешно',
//     };
//   }

//   // Pages: Scan, ManualInput
//   async getEmployeeProducts(profile: IProfile): Promise<IEmployeeProduct[]> {
//     // Получаем данные сотрудника, который сделал запрос
//     const { employeeId, workshopCode, teamNumber, scheduleCode } = profile;

//     // Приводим код графика к каноническому виду («2» → «2-А»)
//     const normalizedScheduleCode = normalizeScheduleCode(
//       scheduleCode as EScheduleCode,
//     );

//     // Получаем связянные сущности
//     const [workshop, team, schedule] = await Promise.all([
//       this.workshopService.getWorkshopByCode(workshopCode),
//       this.teamService.getTeamByNumber(teamNumber),
//       this.scheduleService.getScheduleByCode(normalizedScheduleCode),
//     ]);

//     // Получаем последнюю сохраненную смену в бд
//     const shift = await this.shiftService.getLastShiftWithEmployeeProducts(
//       workshop.id,
//       team.id,
//       schedule.id,
//     );

//     // Находим смену сотрудника
//     const employeeShift = shift.employeeShifts.find(
//       (item) => item.employee.id === employeeId,
//     );

//     if (!employeeShift) {
//       throw new NotFoundException(
//         `Смена сотрудника с ID сотрудника  ${employeeId} не найдена`,
//       );
//     }

//     // Проверяем последнюю смену на актуальность
//     // Если смена старая или работника нет на работе, то выходим из метода
//     if (!isRelevantShift(shift.date, shift.shiftCode)) {
//       throw new ConflictException('Доступ закрыт');
//     }

//     // Проверяем выбранное рабочее место мастером в табеле
//     if (!employeeShift.workplace) {
//       throw new ConflictException(
//         `У сотрудника ${employeeId} не назначено рабочее место`,
//       );
//     }

//     const employeeProducts =
//       await this.employeeProductRepository.findAllByEmployeeShiftId(
//         employeeShift.id,
//       );

//     return employeeProducts.map((product) => ({
//       id: product.id,
//       actionCode: product.actionType.actionCode,
//       heatNumber: product.heatNumber,
//       partyNumber: product.partyNumber,
//       productNumber: product.productNumber,
//     }));
//   }

//   // отчет для бригадира в excel
//   async getEmployeeProductsReport(
//     shiftDate: Date,
//     shiftCode: number,
//     teamNumber: number,
//   ): Promise<IEmployeeProductReport[]> {
//     const workshopCode = EWorkshopCode.W_LPC11;
//     const workshop = await this.workshopService.getWorkshopByCode(workshopCode);

//     const employeeProducts =
//       await this.employeeProductRepository.findAllByShiftParams(
//         workshop.id,
//         shiftDate,
//         shiftCode,
//         teamNumber,
//       );

//     if (employeeProducts.length === 0) {
//       throw new NotFoundException('Смена не найдена');
//     }

//     return employeeProducts.map((product) => ({
//       personalNumber:
//         product.employeeShift.shiftProfession.professionCode ===
//         EProfessionCode.PACKER
//           ? product.employee.personalNumber
//           : null,
//       heatNumber: product.heatNumber,
//       partyNumber: product.partyNumber,
//       productNumber: product.productNumber,
//       actionCode: product.actionType.actionCode,
//       actionName: product.actionType.name.toLowerCase(),
//     }));
//   }
// }
