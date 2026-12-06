import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Employee } from '../../employee/entities/employee.entity';
import { EmployeeShift } from '../../employee-shift/entities/employee-shift.entity';

@Entity({
  name: 'employee_railways',
})
export class EmployeeRailway {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Номер вагона
  @Column({
    name: 'railway_number',
    type: 'integer',
    nullable: false,
  })
  railwayNumber: number;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp with time zone',
  })
  createdAt: Date;

  // Связь: много вагонов — одна смена сотрудника
  // Запись относится к результату работы в конкретной смене.
  // Удаление смены сотрудника обнуляет ссылку, вагоны остаются
  @ManyToOne(
    () => EmployeeShift,
    (employeeShift) => employeeShift.employeeRailways,
    { nullable: true, onDelete: 'SET NULL' },
  )
  @JoinColumn({ name: 'employee_shift_id' })
  employeeShift: EmployeeShift | null;

  // Связь: много вагонов — один сотрудник.
  // Владелец вагонов, хранится всегда, даже без смены.
  // Каскад закрывает вагоны с employee_shift_id = null
  @ManyToOne(() => Employee, (employee) => employee.employeeRailways, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;
}
