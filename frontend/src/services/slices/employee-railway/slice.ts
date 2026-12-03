import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
  createEmployeeRailway,
  deleteEmployeeRailway,
  getEmployeeRailways,
} from './actions';
import { IEmployeeRailway } from '../../../utils/api.interfaces';

interface IEmployeeRailwayState {
  isCreateEmployeeRailwayLoading: boolean;
  createEmployeeRailwayError: string | null;

  isDeleteEmployeeRailwayLoading: boolean;
  deleteEmployeeRailwayError: string | null;

  employeeRailways: IEmployeeRailway[] | null;
  isEmployeeRailwaysLoaded: boolean; // ответ по вагону получен (любой исход)
  isGetEmployeeRailwaysLoading: boolean;
  getEmployeeRailwaysError: string | null;
}

const initialState: IEmployeeRailwayState = {
  isCreateEmployeeRailwayLoading: false,
  createEmployeeRailwayError: null,

  isDeleteEmployeeRailwayLoading: false,
  deleteEmployeeRailwayError: null,

  employeeRailways: null,
  isEmployeeRailwaysLoaded: false,
  isGetEmployeeRailwaysLoading: false,
  getEmployeeRailwaysError: null,
};

export const employeeRailwaySlice = createSlice({
  name: 'employeeRailway',
  initialState,
  reducers: {
    clearCreateEmployeeRailwayError: (state) => {
      state.createEmployeeRailwayError = null;
    },
    clearDeleteEmployeeRailwayError: (state) => {
      state.deleteEmployeeRailwayError = null;
    },
    clearGetEmployeeRailwaysError: (state) => {
      state.getEmployeeRailwaysError = null;
    },
    clearEmployeeRailways: (state) => {
      state.employeeRailways = null;
      state.isEmployeeRailwaysLoaded = false; // вернулись в «неизвестно»
      state.getEmployeeRailwaysError = null; // сброс состояния целиком
    },
  },
  selectors: {
    selectIsCreateEmployeeRailwayLoading: (state: IEmployeeRailwayState) =>
      state.isCreateEmployeeRailwayLoading,
    selectCreateEmployeeRailwayError: (state: IEmployeeRailwayState) =>
      state.createEmployeeRailwayError,

    selectIsDeleteEmployeeRailwayLoading: (state: IEmployeeRailwayState) =>
      state.isDeleteEmployeeRailwayLoading,
    selectDeleteEmployeeRailwayError: (state: IEmployeeRailwayState) =>
      state.deleteEmployeeRailwayError,

    selectEmployeeRailways: (state: IEmployeeRailwayState) =>
      state.employeeRailways,
    selectIsEmployeeRailwaysLoaded: (state: IEmployeeRailwayState) =>
      state.isEmployeeRailwaysLoaded,
    selectIsGetEmployeeRailwaysLoading: (state: IEmployeeRailwayState) =>
      state.isGetEmployeeRailwaysLoading,
    selectGetEmployeeRailwaysError: (state: IEmployeeRailwayState) =>
      state.getEmployeeRailwaysError,
  },
  extraReducers: (builder) => {
    builder
      // Создание вагона
      .addCase(createEmployeeRailway.pending, (state) => {
        state.isCreateEmployeeRailwayLoading = true;
        state.createEmployeeRailwayError = null;
      })
      .addCase(createEmployeeRailway.fulfilled, (state) => {
        state.isCreateEmployeeRailwayLoading = false;
        state.createEmployeeRailwayError = null;
      })
      .addCase(createEmployeeRailway.rejected, (state, action) => {
        state.isCreateEmployeeRailwayLoading = false;
        state.createEmployeeRailwayError =
          action.error.message ?? 'Не удалось создать вагон';
      })

      // Удаление вагона
      .addCase(deleteEmployeeRailway.pending, (state) => {
        state.isDeleteEmployeeRailwayLoading = true;
        state.deleteEmployeeRailwayError = null;
      })
      .addCase(deleteEmployeeRailway.fulfilled, (state) => {
        state.isDeleteEmployeeRailwayLoading = false;
        state.deleteEmployeeRailwayError = null;
      })
      .addCase(deleteEmployeeRailway.rejected, (state, action) => {
        state.isDeleteEmployeeRailwayLoading = false;
        state.deleteEmployeeRailwayError =
          action.error.message ?? 'Не удалось удалить вагон';
      })

      // Получение вагона
      .addCase(getEmployeeRailways.pending, (state) => {
        state.isGetEmployeeRailwaysLoading = true;
        state.getEmployeeRailwaysError = null;
      })
      .addCase(
        getEmployeeRailways.fulfilled,
        (state, action: PayloadAction<IEmployeeRailway[]>) => {
          state.employeeRailways = action.payload;
          state.isGetEmployeeRailwaysLoading = false;
          state.isEmployeeRailwaysLoaded = true;
          state.getEmployeeRailwaysError = null;
        },
      )
      .addCase(getEmployeeRailways.rejected, (state, action) => {
        state.isGetEmployeeRailwaysLoading = false;
        state.isEmployeeRailwaysLoaded = true; // ошибка — тоже завершение
        state.getEmployeeRailwaysError =
          action.error.message ?? 'Не удалось загрузить вагоны';
      });
  },
});

export const {
  clearCreateEmployeeRailwayError,
  clearDeleteEmployeeRailwayError,
  clearGetEmployeeRailwaysError,
  clearEmployeeRailways,
} = employeeRailwaySlice.actions;

export const {
  selectIsCreateEmployeeRailwayLoading,
  selectCreateEmployeeRailwayError,
  selectIsDeleteEmployeeRailwayLoading,
  selectDeleteEmployeeRailwayError,
  selectEmployeeRailways,
  selectIsEmployeeRailwaysLoaded,
  selectIsGetEmployeeRailwaysLoading,
  selectGetEmployeeRailwaysError,
} = employeeRailwaySlice.selectors;
