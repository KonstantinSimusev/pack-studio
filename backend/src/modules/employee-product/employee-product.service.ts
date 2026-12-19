import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ISuccess } from '../../shared/interfaces/api.interface';
import { EActionCode } from '../../shared/enums/enums';

import { EmployeeProductRepository } from './employee-product.repository';

@Injectable()
export class EmployeeProductService {
  constructor(
    private readonly employeeProductRepository: EmployeeProductRepository,
  ) {}

  async hasEmployeeProductDuplicate(
    actionCode: string,
    heatNumber: number,
    partyNumber: number,
    productNumber: number,
  ): Promise<void> {
    // Переупаковку можно сохранять сколько угодно раз — проверка не нужна
    if (actionCode === EActionCode.REPACK) {
      return;
    }

    const products = await this.employeeProductRepository.findAllByNumbers(
      heatNumber,
      partyNumber,
      productNumber,
    );

    // Действия упаковки, которые не могут сохранить один и тот же рулон
    const PACK_ACTION_CODES: EActionCode[] = [
      EActionCode.OUTSIDE_PACK,
      EActionCode.INSIDE_PACK,
    ];

    const isPackAction = PACK_ACTION_CODES.includes(actionCode as EActionCode);

    // Для упаковки/передачи блокируем, если рулон уже в любом из этих двух действий.
    // Для остальных — блокируем только повтор того же самого действия.
    const hasDuplicate = products.some((product) => {
      const existingCode = product.actionType.actionCode as EActionCode;

      return isPackAction
        ? PACK_ACTION_CODES.includes(existingCode)
        : existingCode === actionCode;
    });
    
    if (hasDuplicate) {
      throw new ConflictException('Рулон уже сохранён');
    }
  }

  // Pages: Scan, ManualInput
  // Привязать все рулоны без смены к смене упаковщика
  async bindUnboundProductsToShift(
    employeeId: string,
    employeeShiftId: string,
  ): Promise<void> {
    const products =
      await this.employeeProductRepository.findAllUnboundByEmployeeId(
        employeeId,
      );

    for (const product of products) {
      await this.employeeProductRepository.save({
        id: product.id,
        employeeShift: { id: employeeShiftId },
      });
    }
  }

  // Pages: Scan, ManualInput
  // Отвязать все рулоны смены (мастер отправил упаковщика домой, поставил НБ)
  async unbindProductsFromShift(employeeShiftId: string): Promise<void> {
    const products =
      await this.employeeProductRepository.findAllByEmployeeShiftId(
        employeeShiftId,
      );

    for (const product of products) {
      await this.employeeProductRepository.save({
        id: product.id,
        employeeShift: null,
      });
    }
  }

  // 4. CRUD: Delete
  async deleteEmployeeProduct(id: string): Promise<ISuccess> {
    const result = await this.employeeProductRepository.delete(id);

    if (!result.affected) {
      throw new NotFoundException('Запись продукции не найдена');
    }

    return { message: 'Продукция сотрудника успешно удалена' };
  }
}
