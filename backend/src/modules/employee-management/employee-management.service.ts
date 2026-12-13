import { DataSource } from 'typeorm';

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { EProfessionCode, EScheduleCode } from '../../shared/enums/enums';

import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

import {
  IAccountInfo,
  IEmployeeInfo,
  IProfile,
  ISuccess,
} from '../../shared/interfaces/api.interface';

import { Employee } from '../employee/entities/employee.entity';

import { AssignmentRepository } from '../assignment/assignment.repository';
import { EmployeeRepository } from '../employee/employee.repository';

import { AccountService } from '../account/account.service';
import { EmployeeService } from '../employee/employee.service';
import { ProfessionService } from '../profession/profession.service';
import { ScheduleService } from '../schedule/schedule.service';
import { TeamService } from '../team/team.service';
import { WorkshopService } from '../workshop/workshop.service';
import { EmployeeShift } from '../employee-shift/entities/employee-shift.entity';
import { EmployeeProduct } from '../employee-product/entities/employee-product.entity';
import { EmployeeRailway } from '../employee-railway/entities/employee-railway.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { Account } from '../account/entities/account.entity';

@Injectable()
export class EmployeeManagementService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly assignmentRepository: AssignmentRepository,
    private readonly employeeRepository: EmployeeRepository,

    private readonly accountService: AccountService,
    private readonly employeeService: EmployeeService,
    private readonly professionService: ProfessionService,
    private readonly scheduleService: ScheduleService,
    private readonly teamService: TeamService,
    private readonly workshopService: WorkshopService,
  ) {}

  async createEmployee(dto: CreateEmployeeDto): Promise<IAccountInfo> {
    // Получаем сущности нового сотрудника
    const [workshop, team, profession, schedule] = await Promise.all([
      this.workshopService.getWorkshopByCode(dto.workshopCode),
      this.teamService.getTeamByNumber(dto.teamNumber),
      this.professionService.getProfessionByCode(dto.professionCode),
      this.scheduleService.getScheduleByCode(dto.scheduleCode),
    ]);

    // Проверяем соответствие бригады и графика по штатной позиции (КЛС)
    await this.validateTeamScheduleCompatibility(
      dto.teamNumber,
      dto.scheduleCode,
    );

    // Проверяем уникальность ФИО
    await this.employeeService.validateUniqueFullName(
      dto.lastName,
      dto.firstName,
      dto.patronymic,
    );

    // Проверяем уникальность личного номера
    await this.employeeService.validateUniquePersonalNumber(dto.personalNumber);

    // Проверяем условие - руководитель в бригаде может быть только один
    if (this.isManagerProfessionCode(dto.professionCode as EProfessionCode)) {
      await this.employeeService.existsTeamManager(
        workshop.id,
        team.id,
        profession.id,
        schedule.id,
      );
    }

    // 1. Сначала сотрудник — без него некому ссылаться
    const employee = await this.employeeRepository.create({
      lastName: dto.lastName,
      firstName: dto.firstName,
      patronymic: dto.patronymic,
      personalNumber: dto.personalNumber,
      homeWorkshop: workshop,
      homeTeam: team,
      homeProfession: profession,
      homeSchedule: schedule,
    });

    // 2. Аккаунт — FK employee_id ставится здесь
    const { account, initialPassword } =
      await this.accountService.createAccount(
        dto.lastName,
        dto.firstName,
        dto.patronymic,
        employee,
      );

    // 3. Назначение — тоже со ссылкой на сотрудника
    await this.assignmentRepository.create({
      isActive: true,
      employee,
      currentWorkshop: workshop,
      currentTeam: team,
      currentProfession: profession,
      currentSchedule: schedule,
    });

    return {
      lastName: dto.lastName,
      firstName: dto.firstName,
      patronymic: dto.patronymic,
      personalNumber: employee.personalNumber,
      professionCode: employee.homeProfession.professionCode,
      teamNumber: employee.homeTeam.teamNumber,
      login: account.login,
      password: initialPassword,
    };
  }

  async updateEmployee(
    dto: UpdateEmployeeDto,
    profile: IProfile,
  ): Promise<IEmployeeInfo> {
    const { employeeId } = profile;

    // Получаем сущности
    const [
      employee,
      currentWorkshop,
      currentTeam,
      currentProfession,
      currentSchedule,
      homeWorkshop,
      homeTeam,
      homeProfession,
      homeSchedule,
    ] = await Promise.all([
      this.employeeService.getEmployeeById(dto.id),
      this.workshopService.getWorkshopByCode(dto.currentWorkshopCode),
      this.teamService.getTeamByNumber(dto.currentTeamNumber),
      this.professionService.getProfessionByCode(dto.currentProfessionCode),
      this.scheduleService.getScheduleByCode(dto.currentScheduleCode),
      this.workshopService.getWorkshopByCode(dto.homeWorkshopCode),
      this.teamService.getTeamByNumber(dto.homeTeamNumber),
      this.professionService.getProfessionByCode(dto.homeProfessionCode),
      this.scheduleService.getScheduleByCode(dto.homeScheduleCode),
    ]);

    // Проверяем условия - сотрудник не может редактировать собственные данные
    if (employeeId === employee.id) {
      throw new ConflictException('Нельзя редактировать себя');
    }

    // Проверяем соответствие бригады и графика (current-поля)
    await this.validateTeamScheduleCompatibility(
      dto.currentTeamNumber,
      dto.currentScheduleCode,
    );

    // Проверяем соответствие бригады и графика (КЛС)
    await this.validateTeamScheduleCompatibility(
      dto.homeTeamNumber,
      dto.homeScheduleCode,
    );

    // Проверяем условие - руководитель в бригаде может быть только один
    if (
      this.isManagerProfessionCode(dto.currentProfessionCode as EProfessionCode)
    ) {
      await this.employeeService.existsTeamManagerExcluding(
        employee.id,
        currentWorkshop.id,
        currentTeam.id,
        currentProfession.id,
        currentSchedule.id,
      );
    }

    // Обновление home-связей сотрудника (штатная позиция)
    employee.homeWorkshop = homeWorkshop;
    employee.homeTeam = homeTeam;
    employee.homeProfession = homeProfession;
    employee.homeSchedule = homeSchedule;

    // Обновление current-связей назначения напрямую через точку
    const assignment = employee.assignment;
    assignment.currentWorkshop = currentWorkshop;
    assignment.currentTeam = currentTeam;
    assignment.currentProfession = currentProfession;
    assignment.currentSchedule = currentSchedule;
    assignment.isActive = dto.hasAccess;

    // Сохранение изменений сотрудника
    await this.employeeRepository.save(employee);

    // Сохранение изменений назначения
    await this.assignmentRepository.save(assignment);

    // Возврат результата
    return this.getEmployeeInfo(employee.personalNumber);
  }

  // async updateEmployee(
  //   dto: UpdateEmployeeDto,
  //   profile: IProfile,
  // ): Promise<IEmployeeInfo> {
  //   const { employeeId } = profile;

  //   // Получаем сущности
  //   const [
  //     employee,
  //     currentWorkshop,
  //     currentTeam,
  //     currentProfession,
  //     currentSchedule,
  //     homeWorkshop,
  //     homeTeam,
  //     homeProfession,
  //     homeSchedule,
  //   ] = await Promise.all([
  //     this.employeeService.getEmployeeById(dto.id),
  //     this.workshopService.getWorkshopByCode(dto.currentWorkshopCode),
  //     this.teamService.getTeamByNumber(dto.currentTeamNumber),
  //     this.professionService.getProfessionByCode(dto.currentProfessionCode),
  //     this.scheduleService.getScheduleByCode(dto.currentScheduleCode),
  //     this.workshopService.getWorkshopByCode(dto.homeWorkshopCode),
  //     this.teamService.getTeamByNumber(dto.homeTeamNumber),
  //     this.professionService.getProfessionByCode(dto.homeProfessionCode),
  //     this.scheduleService.getScheduleByCode(dto.homeScheduleCode),
  //   ]);

  //   // Проверяем условия - cотрудник не может редактировать собственные данные
  //   if (employeeId === employee.id) {
  //     throw new ConflictException('Нельзя редактировать себя');
  //   }

  //   // Проверяем соответствие бригады и графика (current-поля)
  //   await this.validateTeamScheduleCompatibility(
  //     dto.currentTeamNumber,
  //     dto.currentScheduleCode,
  //   );

  //   // Проверяем соответствие бригады и графика (КЛС)
  //   await this.validateTeamScheduleCompatibility(
  //     dto.homeTeamNumber,
  //     dto.homeScheduleCode,
  //   );

  //   // Проверяем условие - руководитель в бригаде может быть только один
  //   if (
  //     this.isManagerProfessionCode(dto.currentProfessionCode as EProfessionCode)
  //   ) {
  //     await this.employeeService.existsTeamManagerExcluding(
  //       employee.id,
  //       currentWorkshop.id,
  //       currentTeam.id,
  //       currentProfession.id,
  //       currentSchedule.id,
  //     );
  //   }

  //   // Обновление связей
  //   employee.homeWorkshop = homeWorkshop;
  //   employee.homeTeam = homeTeam;
  //   employee.homeProfession = homeProfession;
  //   employee.homeSchedule = homeSchedule;

  //   // Сохранение изменений сотрудника
  //   await this.employeeRepository.save(employee);

  //   // Сохранение изменений назначения
  //   await this.assignmentService.updateByEmployee(
  //     employee.id,
  //     currentWorkshop,
  //     currentTeam,
  //     currentProfession,
  //     currentSchedule,
  //     dto.hasAccess,
  //   );

  //   // Возврат результата
  //   return this.getEmployeeInfo(employee.personalNumber);
  // }

  async getEmployeeInfo(personalNumber: number): Promise<IEmployeeInfo> {
    const employee =
      await this.employeeService.getEmployeeByPersonalNumber(personalNumber);

    const assignment = employee.assignment;

    return {
      id: employee.id,
      lastName: employee.lastName,
      firstName: employee.firstName,
      patronymic: employee.patronymic,
      personalNumber: employee.personalNumber,

      hasAccess: assignment.isActive,

      currentWorkshopCode: assignment.currentWorkshop.workshopCode,
      currentWorkshopName: assignment.currentWorkshop.name,
      currentTeamNumber: assignment.currentTeam.teamNumber,
      currentProfessionCode: assignment.currentProfession.professionCode,
      currentProfessionName: assignment.currentProfession.name,
      currentScheduleCode: assignment.currentSchedule.scheduleCode,
      currentScheduleName: assignment.currentSchedule.name,

      homeWorkshopCode: employee.homeWorkshop.workshopCode,
      homeWorkshopName: employee.homeWorkshop.name,
      homeTeamNumber: employee.homeTeam.teamNumber,
      homeProfessionCode: employee.homeProfession.professionCode,
      homeProfessionName: employee.homeProfession.name,
      homeScheduleCode: employee.homeSchedule.scheduleCode,
      homeScheduleName: employee.homeSchedule.name,
    };
  }

  async deleteEmployee(id: string, profile: IProfile): Promise<ISuccess> {
    const { employeeId } = profile;

    // 1. Получаем сотрудника для проверки прав и существования
    const employee = await this.employeeService.getEmployeeById(id);

    // 2. Бизнес-правило: нельзя удалять себя
    if (employeeId === employee.id) {
      throw new ConflictException('Нельзя удалить себя');
    }

    // --- ГЛАВНОЕ: создаём queryRunner здесь ---
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 3. УДАЛЕНИЕ ЗАВИСИМОСТЕЙ (Только через queryRunner.manager!)
      await queryRunner.manager.delete(EmployeeRailway, { employee: { id } });
      await queryRunner.manager.delete(EmployeeProduct, { employee: { id } });
      await queryRunner.manager.delete(EmployeeShift, { employee: { id } });
      await queryRunner.manager.delete(Assignment, { employee: { id } });
      await queryRunner.manager.delete(Account, { employee: { id } });
      await queryRunner.manager.delete(Employee, { id });

      await queryRunner.commitTransaction();
      return { message: 'Работник удален успешно' };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private isManagerProfessionCode(code: EProfessionCode): boolean {
    return [
      EProfessionCode.HEAD,
      EProfessionCode.LEAD_MASTER,
      EProfessionCode.DETAIL_MASTER,
      EProfessionCode.MASTER,
    ].includes(code);
  }

  private SCHEDULE_TEAM_RULES: Record<string, number[]> = {
    [EScheduleCode.S_5B1]: [5],
    [EScheduleCode.S_2]: [1, 2, 3, 4],
    [EScheduleCode.S_2A]: [1, 2, 3, 4],
    [EScheduleCode.S_9]: [1, 2],
  };

  private async validateTeamScheduleCompatibility(
    teamNumber: number,
    scheduleCode: string,
  ): Promise<void> {
    // Получаем допустимые бригады для графика
    const allowedTeams = this.SCHEDULE_TEAM_RULES[scheduleCode];

    // Проверяем, входит ли бригада в список допустимых
    if (!allowedTeams.includes(teamNumber)) {
      throw new ConflictException('График не соответствует бригаде');
    }
  }
}
