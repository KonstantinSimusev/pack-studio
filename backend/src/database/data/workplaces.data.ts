import { IWorkplaceData } from '../../shared/interfaces/api.interface';

export const workplaces: IWorkplaceData[] = [
  // Руководство ЛПЦ-11
  { name: 'ЛПЦ-11', workshopCode: 'W_LPC11', professionCode: 'HEAD' },
  { name: 'ЛПЦ-11', workshopCode: 'W_LPC11', professionCode: 'MASTER' },
  {
    name: 'ЛПЦ-11',
    workshopCode: 'W_LPC11',
    professionCode: 'DETAIL_MASTER',
  },

  // ЛУМ
  { name: 'ЛУР', workshopCode: 'W_LPC11', professionCode: 'PACKER_LUR' },
  { name: 'ЛУР', workshopCode: 'W_LPC11', professionCode: 'LEAD_OPERATOR' },
  { name: 'ЛУР', workshopCode: 'W_LPC11', professionCode: 'OPERATOR' },

  // Очереди упаковки
  {
    name: '1 очередь',
    workshopCode: 'W_LPC11',
    professionCode: 'PACKER',
  },
  {
    name: '2 очередь',
    workshopCode: 'W_LPC11',
    professionCode: 'PACKER',
  },
  {
    name: '3 очередь',
    workshopCode: 'W_LPC11',
    professionCode: 'PACKER',
  },

  // Ж/д тупики
  { name: 'Ж/д тупик № 6', workshopCode: 'W_LPC11', professionCode: 'STACKER' },
  { name: 'Ж/д тупик № 7', workshopCode: 'W_LPC11', professionCode: 'STACKER' },
  { name: 'Ж/д тупик № 8', workshopCode: 'W_LPC11', professionCode: 'STACKER' },
  { name: 'Ж/д тупик № 10', workshopCode: 'W_LPC11', professionCode: 'STACKER' },

  // Производство реквизитов
  {
    name: 'Реквизиты',
    workshopCode: 'W_LPC11',
    professionCode: 'PACKING_FOREMAN',
  },
  {
    name: 'Реквизиты',
    workshopCode: 'W_LPC11',
    professionCode: 'DRIVER',
  },
  {
    name: 'Реквизиты',
    workshopCode: 'W_LPC11',
    professionCode: 'CUTTER',
  },
];
