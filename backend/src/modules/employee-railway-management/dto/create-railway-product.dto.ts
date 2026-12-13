import { Transform } from 'class-transformer';
import { IsInt, Max, MaxLength, Min, MinLength } from 'class-validator';
import { toNumber, toString } from '../../../shared/utils/utils';

export class CreateEmployeeRailwayDto {
  @Transform(({ value }) => toString(value))
  @MinLength(2, { message: 'Фамилия должна быть от 2 символов' })
  @MaxLength(100, { message: 'Фамилия не может превышать 50 символов' })
  workplaceName: string;

  @Transform(({ value }) => toNumber(value))
  @IsInt({ message: 'Номер вагона должен быть целым числом' })
  @Min(1000, { message: 'Номер вагона должен содержать не менее 4 цифр' })
  @Max(9999999999, {
    message: 'Номер вагона должен содержать не более 10 цифр',
  })
  railwayNumber: number;
}
