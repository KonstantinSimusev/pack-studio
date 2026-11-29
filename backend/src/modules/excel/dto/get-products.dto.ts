import { Transform, Type } from 'class-transformer';
import { IsDate, IsInt, Max, Min } from 'class-validator';
import { toNumber } from '../../../shared/utils/utils';

export class GetEmployeeProductsDto {
  @Type(() => Date)
  @IsDate({ message: 'Дата смены должна быть валидной датой' })
  date: Date;

  @Transform(({ value }) => toNumber(value))
  @IsInt({ message: 'Код смены должен быть целым числом' })
  @Min(1, { message: 'Код смены должен быть не менее 1' })
  @Max(2, { message: 'Код смены должен быть не более 2' })
  shiftCode: number;

  @Transform(({ value }) => toNumber(value))
  @IsInt({ message: 'Номер бригады должен быть целым числом' })
  @Min(1, { message: 'Номер бригады должен быть не менее 1' })
  @Max(5, { message: 'Номер бригады должен быть не более 5' })
  teamNumber: number;
}
