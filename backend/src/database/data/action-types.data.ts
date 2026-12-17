import { IActionType } from '../../shared/interfaces/api.interface';

export const actionTypes: IActionType[] = [
  { actionCode: 'outsidePack', name: 'Упаковка рулона' },
  { actionCode: 'insidePack', name: 'Межцеховая передача' },
  { actionCode: 'repack', name: 'Переупаковка рулона' },
  { actionCode: 'fixPallet', name: 'Припаковка поддона' },
  { actionCode: 'bagCase', name: 'Установка чехла' },
  { actionCode: 'fixRailway', name: 'Раскрепление вагона' },
];
