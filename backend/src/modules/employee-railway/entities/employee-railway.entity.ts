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
import { Workplace } from '../../work-place/entities/work-place.entity';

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
  @ManyToOne(
    () => EmployeeShift,
    (employeeShift) => employeeShift.employeeRailways,
    { nullable: false },
  )
  @JoinColumn({ name: 'employee_shift_id' })
  employeeShift: EmployeeShift;

  // Связь: много вагонов — один сотрудник
  @ManyToOne(() => Employee, (employee) => employee.employeeRailways, {
    nullable: false,
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  // Связь: много вагонов — одно рабочее место
  @ManyToOne(() => Workplace, (workplace) => workplace.employeeRailways, {
    nullable: false,
  })
  @JoinColumn({ name: 'work_place_id' })
  workplace: Workplace;
}
