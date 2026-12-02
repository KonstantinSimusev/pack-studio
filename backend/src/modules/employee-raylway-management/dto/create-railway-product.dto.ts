import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { toNumber } from '../../../shared/utils/utils';

export class CreateEmployeeRailwayDto {
  @Transform(({ value }) => toNumber(value))
  @IsInt({ message: 'Номер вагона должен быть целым числом' })
  @Min(1000, { message: 'Номер вагона должен содержать не менее 4 цифр' })
  @Max(9999999999, {
    message: 'Номер вагона должен содержать не более 10 цифр',
  })
  railwayNumber: number;
}
