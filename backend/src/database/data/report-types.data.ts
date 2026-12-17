import { IReportType } from '../../shared/interfaces/api.interface';

export const reportTypes: IReportType[] = [
  { typeCode: '001_production', name: 'Производство', unit: 'шт' },
  { typeCode: '002_shipment', name: 'Отгрузка', unit: 'ваг' },
  { typeCode: '003_pack', name: 'Упаковка', unit: 'шт' },
  { typeCode: '004_fix', name: 'Раскрепление', unit: 'ваг' },
  { typeCode: '005_residue', name: 'Остатки', unit: 'шт' },
  { typeCode: '006_repack', name: 'Переупаковка', unit: 'шт' },
  { typeCode: '007_bagCase', name: 'Установка чехлов', unit: 'шт' },
  { typeCode: '008_fixPallet', name: 'Припаковка поддонов', unit: 'шт' },
];
