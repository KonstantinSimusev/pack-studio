import { ConflictException, INestApplicationContext } from '@nestjs/common';

import { IAccountInfo } from '../../shared/interfaces/api.interface';
import { formatFioShort } from '../../shared/utils/utils';
import { employees } from '../data/employees.data';
import { EmployeeManagementService } from '../../modules/employee-management/employee-management.service';

export const seedEmployees = async (
  app: INestApplicationContext,
): Promise<void> => {
  const service = app.get(EmployeeManagementService);

  const accounts: IAccountInfo[] = [];

  for (const dto of employees) {
    try {
      const account = await service.createEmployee(dto);
      accounts.push(account);
      console.log(
        `Создан: ${account.lastName} ${account.firstName} ${account.patronymic}`,
      );
    } catch (e) {
      // Повторный запуск: сервис не даст создать второго работника
      // с тем же ФИО — таких пропускаем
      if (e instanceof ConflictException) {
        console.log(
          `Пропущен (уже существует): ${dto.lastName} ${dto.firstName}`,
        );
        continue;
      }
      throw e;
    }
  }

  // Сортировка: бригада (1 → 5) → профессия (алфавит) → ФИО (алфавит)
  const sorted = [...accounts].sort((a, b) => {
    if (a.teamNumber !== b.teamNumber) {
      return a.teamNumber - b.teamNumber;
    }
    if (a.professionCode !== b.professionCode) {
      return a.professionCode.localeCompare(b.professionCode);
    }
    return [a.lastName, a.firstName, a.patronymic]
      .join(' ')
      .localeCompare([b.lastName, b.firstName, b.patronymic].join(' '), 'ru');
  });

  console.log(`Сотрудники созданы: ${sorted.length} записей`);

  const tableData = sorted.reduce<Record<number, any>>((acc, account, i) => {
    acc[i + 1] = {
      ФИО: formatFioShort(
        account.lastName,
        account.firstName,
        account.patronymic,
      ),
      'Личный №': account.personalNumber,
      Профессия: account.professionCode,
      '№ бр': account.teamNumber,
      Логин: account.login,
      Пароль: account.password,
    };
    return acc;
  }, {});

  console.table(tableData);
};
