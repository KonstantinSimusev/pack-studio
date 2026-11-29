import { createSlice } from '@reduxjs/toolkit';
import {
  downloadExcelEmployeeProductsReport,
  downloadExcelShiftReport,
} from './actions';

interface IExcelState {
  isShiftReportDownloading: boolean;
  shiftReportDownloadError: string | null;

  isProductsReportDownloading: boolean;
  productsReportDownloadError: string | null;
}

const initialState: IExcelState = {
  isShiftReportDownloading: false,
  shiftReportDownloadError: null,

  isProductsReportDownloading: false,
  productsReportDownloadError: null,
};

export const excelSlice = createSlice({
  name: 'excel',
  initialState,
  reducers: {
    clearShiftReportDownloadError: (state) => {
      state.shiftReportDownloadError = null;
    },
    clearProductsReportDownloadError: (state) => {
      state.productsReportDownloadError = null;
    },
  },
  selectors: {
    selectIsShiftReportDownloading: (state: IExcelState) =>
      state.isShiftReportDownloading,
    selectShiftReportDownloadError: (state: IExcelState) =>
      state.shiftReportDownloadError,

    selectIsProductsReportDownloading: (state: IExcelState) =>
      state.isProductsReportDownloading,
    selectProductsReportDownloadError: (state: IExcelState) =>
      state.productsReportDownloadError,
  },
  extraReducers: (builder) => {
    builder
      .addCase(downloadExcelShiftReport.pending, (state) => {
        state.isShiftReportDownloading = true;
        state.shiftReportDownloadError = null;
      })
      .addCase(downloadExcelShiftReport.fulfilled, (state) => {
        state.isShiftReportDownloading = false;
        state.shiftReportDownloadError = null;
      })
      .addCase(downloadExcelShiftReport.rejected, (state, action) => {
        state.isShiftReportDownloading = false;
        state.shiftReportDownloadError =
          action.error.message ?? 'Не удалось скачать отчёт';
      })

      .addCase(downloadExcelEmployeeProductsReport.pending, (state) => {
        state.isProductsReportDownloading = true;
        state.productsReportDownloadError = null;
      })
      .addCase(downloadExcelEmployeeProductsReport.fulfilled, (state) => {
        state.isProductsReportDownloading = false;
        state.productsReportDownloadError = null;
      })
      .addCase(
        downloadExcelEmployeeProductsReport.rejected,
        (state, action) => {
          state.isProductsReportDownloading = false;
          state.productsReportDownloadError =
            action.error.message ?? 'Не удалось скачать отчёт по продукции';
        },
      );
  },
});

export const {
  clearShiftReportDownloadError,
  clearProductsReportDownloadError,
} = excelSlice.actions;

export const {
  selectIsShiftReportDownloading,
  selectShiftReportDownloadError,
  selectIsProductsReportDownloading,
  selectProductsReportDownloadError,
} = excelSlice.selectors;
