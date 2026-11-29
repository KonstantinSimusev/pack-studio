import { IActionType } from '../../shared/interfaces/api.interface';

export const actionTypes: IActionType[] = [
  { actionCode: 'pack', name: 'Упаковка рулона' },
  { actionCode: 'repack', name: 'Переупаковка рулона' },
  { actionCode: 'fix', name: 'Припаковка поддона' },
  { actionCode: 'case', name: 'Установка чехла' },
  { actionCode: 'railway', name: 'Раскрепление вагона' },
];
