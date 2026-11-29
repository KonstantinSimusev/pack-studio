import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
  createEmployeeProduct,
  deleteEmployeeProduct,
  getEmployeeProducts,
} from './actions';
import { IEmployeeProduct } from '../../../utils/api.interfaces';

interface IEmployeeProductState {
  isCreateEmployeeProductLoading: boolean;
  createEmployeeProductError: string | null;

  isDeleteEmployeeProductLoading: boolean;
  deleteEmployeeProductError: string | null;

  employeeProducts: IEmployeeProduct[] | null;
  isEmployeeProductsLoaded: boolean; // ответ по продукции получен (любой исход)
  isGetEmployeeProductsLoading: boolean;
  getEmployeeProductsError: string | null;
}

const initialState: IEmployeeProductState = {
  isCreateEmployeeProductLoading: false,
  createEmployeeProductError: null,

  isDeleteEmployeeProductLoading: false,
  deleteEmployeeProductError: null,

  employeeProducts: null,
  isEmployeeProductsLoaded: false,
  isGetEmployeeProductsLoading: false,
  getEmployeeProductsError: null,
};

export const employeeProductSlice = createSlice({
  name: 'employeeProduct',
  initialState,
  reducers: {
    clearCreateEmployeeProductError: (state) => {
      state.createEmployeeProductError = null;
    },
    clearDeleteEmployeeProductError: (state) => {
      state.deleteEmployeeProductError = null;
    },
    clearGetEmployeeProductsError: (state) => {
      state.getEmployeeProductsError = null;
    },
    clearEmployeeProducts: (state) => {
      state.employeeProducts = null;
      state.isEmployeeProductsLoaded = false; // вернулись в «неизвестно»
      state.getEmployeeProductsError = null; // сброс состояния целиком
    },
  },
  selectors: {
    selectIsCreateEmployeeProductLoading: (state: IEmployeeProductState) =>
      state.isCreateEmployeeProductLoading,
    selectCreateEmployeeProductError: (state: IEmployeeProductState) =>
      state.createEmployeeProductError,

    selectIsDeleteEmployeeProductLoading: (state: IEmployeeProductState) =>
      state.isDeleteEmployeeProductLoading,
    selectDeleteEmployeeProductError: (state: IEmployeeProductState) =>
      state.deleteEmployeeProductError,

    selectEmployeeProducts: (state: IEmployeeProductState) =>
      state.employeeProducts,
    selectIsEmployeeProductsLoaded: (state: IEmployeeProductState) =>
      state.isEmployeeProductsLoaded,
    selectIsGetEmployeeProductsLoading: (state: IEmployeeProductState) =>
      state.isGetEmployeeProductsLoading,
    selectGetEmployeeProductsError: (state: IEmployeeProductState) =>
      state.getEmployeeProductsError,
  },
  extraReducers: (builder) => {
    builder
      // Создание продукции
      .addCase(createEmployeeProduct.pending, (state) => {
        state.isCreateEmployeeProductLoading = true;
        state.createEmployeeProductError = null;
      })
      .addCase(createEmployeeProduct.fulfilled, (state) => {
        state.isCreateEmployeeProductLoading = false;
        state.createEmployeeProductError = null;
      })
      .addCase(createEmployeeProduct.rejected, (state, action) => {
        state.isCreateEmployeeProductLoading = false;
        state.createEmployeeProductError =
          action.error.message ?? 'Не удалось создать продукцию';
      })

      // Удаление продукции
      .addCase(deleteEmployeeProduct.pending, (state) => {
        state.isDeleteEmployeeProductLoading = true;
        state.deleteEmployeeProductError = null;
      })
      .addCase(deleteEmployeeProduct.fulfilled, (state) => {
        state.isDeleteEmployeeProductLoading = false;
        state.deleteEmployeeProductError = null;
      })
      .addCase(deleteEmployeeProduct.rejected, (state, action) => {
        state.isDeleteEmployeeProductLoading = false;
        state.deleteEmployeeProductError =
          action.error.message ?? 'Не удалось удалить продукцию';
      })

      // Получение продукции
      .addCase(getEmployeeProducts.pending, (state) => {
        state.isGetEmployeeProductsLoading = true;
        state.getEmployeeProductsError = null;
      })
      .addCase(
        getEmployeeProducts.fulfilled,
        (state, action: PayloadAction<IEmployeeProduct[]>) => {
          state.employeeProducts = action.payload;
          state.isGetEmployeeProductsLoading = false;
          state.isEmployeeProductsLoaded = true;
          state.getEmployeeProductsError = null;
        },
      )
      .addCase(getEmployeeProducts.rejected, (state, action) => {
        state.isGetEmployeeProductsLoading = false;
        state.isEmployeeProductsLoaded = true; // ошибка — тоже завершение
        state.getEmployeeProductsError =
          action.error.message ?? 'Не удалось загрузить продукцию';
      });
  },
});

export const {
  clearCreateEmployeeProductError,
  clearDeleteEmployeeProductError,
  clearGetEmployeeProductsError,
  clearEmployeeProducts,
} = employeeProductSlice.actions;

export const {
  selectIsCreateEmployeeProductLoading,
  selectCreateEmployeeProductError,
  selectIsDeleteEmployeeProductLoading,
  selectDeleteEmployeeProductError,
  selectEmployeeProducts,
  selectIsEmployeeProductsLoaded,
  selectIsGetEmployeeProductsLoading,
  selectGetEmployeeProductsError,
} = employeeProductSlice.selectors;
