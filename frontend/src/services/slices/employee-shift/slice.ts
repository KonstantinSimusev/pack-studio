import { createSlice } from '@reduxjs/toolkit';

import {
  createEmployeeShift,
  deleteEmployeeShift,
  getEmployeeProductShift,
  updateEmployeeShift,
} from './actions';
import { IEmployeeProductShiftDetail } from '../../../utils/api.interfaces';

interface IEmployeeShiftState {
  addedEmployeeShiftId: string | null;

  isCreateEmployeeShiftLoading: boolean;
  createEmployeeShiftError: string | null;

  isUpdateEmployeeShiftLoading: boolean;
  updateEmployeeShiftError: string | null;

  isDeleteEmployeeShiftLoading: boolean;
  deleteEmployeeShiftError: string | null;

  // Смена работника с продукцией и вагонами — свой домен со своими состояниями
  employeeProductShift: IEmployeeProductShiftDetail | null;
  isEmployeeProductShiftLoaded: boolean; // ответ по смене работника получен (любой исход)
  isGetEmployeeProductShiftLoading: boolean;
  getEmployeeProductShiftError: string | null;
}

const initialState: IEmployeeShiftState = {
  addedEmployeeShiftId: null,

  isCreateEmployeeShiftLoading: false,
  createEmployeeShiftError: null,

  isUpdateEmployeeShiftLoading: false,
  updateEmployeeShiftError: null,

  isDeleteEmployeeShiftLoading: false,
  deleteEmployeeShiftError: null,

  employeeProductShift: null,
  isEmployeeProductShiftLoaded: false,
  isGetEmployeeProductShiftLoading: false,
  getEmployeeProductShiftError: null,
};

export const employeeShiftSlice = createSlice({
  name: 'employeeShift',
  initialState,
  reducers: {
    clearAddedEmployeeShiftId: (state) => {
      state.addedEmployeeShiftId = null;
    },
    clearCreateEmployeeShift: (state) => {
      state.isCreateEmployeeShiftLoading = false;
      state.createEmployeeShiftError = null;
    },
    clearUpdateEmployeeShift: (state) => {
      state.isUpdateEmployeeShiftLoading = false;
      state.updateEmployeeShiftError = null;
    },
    clearDeleteEmployeeShift: (state) => {
      state.isDeleteEmployeeShiftLoading = false;
      state.deleteEmployeeShiftError = null;
    },
    clearEmployeeProductShift: (state) => {
      state.employeeProductShift = null;
      state.isEmployeeProductShiftLoaded = false; // вернулись в «неизвестно»
    },
    clearGetEmployeeProductShiftError: (state) => {
      state.getEmployeeProductShiftError = null;
    },
  },
  selectors: {
    selectAddedEmployeeShiftId: (state: IEmployeeShiftState) =>
      state.addedEmployeeShiftId,

    selectIsCreateEmployeeShiftLoading: (state: IEmployeeShiftState) =>
      state.isCreateEmployeeShiftLoading,
    selectCreateEmployeeShiftError: (state: IEmployeeShiftState) =>
      state.createEmployeeShiftError,

    selectIsUpdateEmployeeShiftLoading: (state: IEmployeeShiftState) =>
      state.isUpdateEmployeeShiftLoading,
    selectUpdateEmployeeShiftError: (state: IEmployeeShiftState) =>
      state.updateEmployeeShiftError,

    selectIsDeleteEmployeeShiftLoading: (state: IEmployeeShiftState) =>
      state.isDeleteEmployeeShiftLoading,
    selectDeleteEmployeeShiftError: (state: IEmployeeShiftState) =>
      state.deleteEmployeeShiftError,

    selectEmployeeProductShift: (state: IEmployeeShiftState) =>
      state.employeeProductShift,
    selectIsEmployeeProductShiftLoaded: (state: IEmployeeShiftState) =>
      state.isEmployeeProductShiftLoaded,
    selectIsGetEmployeeProductShiftLoading: (state: IEmployeeShiftState) =>
      state.isGetEmployeeProductShiftLoading,
    selectGetEmployeeProductShiftError: (state: IEmployeeShiftState) =>
      state.getEmployeeProductShiftError,
  },
  extraReducers: (builder) => {
    builder
      // Обработчики createEmployeeShift
      .addCase(createEmployeeShift.pending, (state) => {
        state.isCreateEmployeeShiftLoading = true;
        state.createEmployeeShiftError = null;
      })
      .addCase(createEmployeeShift.fulfilled, (state, action) => {
        state.isCreateEmployeeShiftLoading = false;
        state.createEmployeeShiftError = null;
        state.addedEmployeeShiftId = action.payload.employeeShiftId ?? null;
      })
      .addCase(createEmployeeShift.rejected, (state, action) => {
        state.isCreateEmployeeShiftLoading = false;
        state.createEmployeeShiftError =
          action.error.message ?? 'Не удалось создать смену сотрудника';
      })

      // Обработчики updateEmployeeShift — по аналогии
      .addCase(updateEmployeeShift.pending, (state) => {
        state.isUpdateEmployeeShiftLoading = true;
        state.updateEmployeeShiftError = null;
      })
      .addCase(updateEmployeeShift.fulfilled, (state) => {
        state.isUpdateEmployeeShiftLoading = false;
        state.updateEmployeeShiftError = null;
      })
      .addCase(updateEmployeeShift.rejected, (state, action) => {
        state.isUpdateEmployeeShiftLoading = false;
        state.updateEmployeeShiftError =
          action.error.message ?? 'Не удалось обновить смену сотрудника';
      })

      // Обработчики deleteEmployeeShift
      .addCase(deleteEmployeeShift.pending, (state) => {
        state.isDeleteEmployeeShiftLoading = true;
        state.deleteEmployeeShiftError = null;
      })
      .addCase(deleteEmployeeShift.fulfilled, (state) => {
        state.isDeleteEmployeeShiftLoading = false;
        state.deleteEmployeeShiftError = null;
      })
      .addCase(deleteEmployeeShift.rejected, (state, action) => {
        state.isDeleteEmployeeShiftLoading = false;
        state.deleteEmployeeShiftError =
          action.error.message ?? 'Не удалось удалить смену сотрудника';
      })

      // Получение смены работника с продукцией и вагонами — пишет только в employeeProductShift
      .addCase(getEmployeeProductShift.pending, (state) => {
        state.isGetEmployeeProductShiftLoading = true;
        state.getEmployeeProductShiftError = null;
      })
      .addCase(getEmployeeProductShift.fulfilled, (state, action) => {
        state.isGetEmployeeProductShiftLoading = false;
        state.getEmployeeProductShiftError = null;
        state.employeeProductShift = action.payload;
        state.isEmployeeProductShiftLoaded = true; // <- ключ
      })
      .addCase(getEmployeeProductShift.rejected, (state, action) => {
        state.isGetEmployeeProductShiftLoading = false;
        state.getEmployeeProductShiftError =
          action.error.message ?? 'Не удалось получить смену работника';
        state.isEmployeeProductShiftLoaded = true; // ошибка — тоже завершение
      });
  },
});

// Экспорт действий
export const {
  clearAddedEmployeeShiftId,
  clearCreateEmployeeShift,
  clearUpdateEmployeeShift,
  clearDeleteEmployeeShift,
  clearEmployeeProductShift,
  clearGetEmployeeProductShiftError,
} = employeeShiftSlice.actions;

// Экспорт селекторов
export const {
  selectAddedEmployeeShiftId,
  selectIsCreateEmployeeShiftLoading,
  selectCreateEmployeeShiftError,
  selectIsUpdateEmployeeShiftLoading,
  selectUpdateEmployeeShiftError,
  selectIsDeleteEmployeeShiftLoading,
  selectDeleteEmployeeShiftError,
  selectEmployeeProductShift,
  selectIsEmployeeProductShiftLoaded,
  selectIsGetEmployeeProductShiftLoading,
  selectGetEmployeeProductShiftError,
} = employeeShiftSlice.selectors;
