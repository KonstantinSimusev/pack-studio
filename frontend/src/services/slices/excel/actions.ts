import { createAsyncThunk } from '@reduxjs/toolkit';

import { ISearchShift } from '../../../utils/api.interfaces';
import { monthNamesShort } from '../../../utils/utils';
// import { delay } from '../../../utils/utils';

import {
  downloadExcelEmployeeProductsReportApi,
  downloadExcelShiftReportApi,
} from '../../../utils/api/excel.api';

export const downloadExcelShiftReport = createAsyncThunk<void, string>(
  'report/downloadExcelShiftReport',
  async (shiftId: string) => {
    const blob = await downloadExcelShiftReportApi(shiftId);
    // await delay(1000);

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'report.xlsx';
    link.rel = 'noopener';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
  },
);

export const downloadExcelEmployeeProductsReport = createAsyncThunk<
  void,
  ISearchShift
>('report/downloadExcelEmployeeProductsReport', async (data: ISearchShift) => {
  const blob = await downloadExcelEmployeeProductsReportApi(data);
  // await delay(1000);

  // Разбираем дату формата YYYY-MM-DD на число и месяц
  const [, monthStr, dayStr] = data.date.split('-');

  // Собираем имя файла: 27_ноя_см_1_бр_1.xlsx
  const fileName = `${Number(dayStr)}_${monthNamesShort[Number(monthStr) - 1]}_см_${data.shiftCode}_бр_${data.teamNumber}.xlsx`;

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.URL.revokeObjectURL(url);
});
