import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  IAddSuccess,
  ICreateEmployeeShift,
  IEmployeeProductShiftDetail,
  ISuccess,
  IUpdateEmployeeShift,
} from '../../../utils/api.interfaces';

import {
  createEmployeeShiftApi,
  deleteEmployeeShiftApi,
  getEmployeeProductShiftApi,
  updateEmployeeShiftApi,
} from '../../../utils/api/employee-shift.api';
// import { delay } from '../../../utils/utils';

export const createEmployeeShift = createAsyncThunk<
  IAddSuccess,
  ICreateEmployeeShift
>(
  'employee-shift/create',
  async (data: ICreateEmployeeShift): Promise<IAddSuccess> => {
    try {
      const response = await createEmployeeShiftApi(data);
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Что-то пошло не так');
    }
  },
);

export const updateEmployeeShift = createAsyncThunk<
  ISuccess,
  IUpdateEmployeeShift
>(
  'employee-shift/update',
  async (data: IUpdateEmployeeShift): Promise<ISuccess> => {
    try {
      const response = await updateEmployeeShiftApi(data);
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Что-то пошло не так');
    }
  },
);

export const deleteEmployeeShift = createAsyncThunk<ISuccess, string>(
  'employee-shift/delete',
  async (id: string): Promise<ISuccess> => {
    try {
      const response = await deleteEmployeeShiftApi(id);
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Что-то пошло не так');
    }
  },
);

// Employee Product Shift Page: смена работника по id смены —
// продукция и вагоны за смену
export const getEmployeeProductShift = createAsyncThunk<
  IEmployeeProductShiftDetail,
  string
>(
  'employee-shift/get',
  async (id: string): Promise<IEmployeeProductShiftDetail> => {
    try {
      const response = await getEmployeeProductShiftApi(id);
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Что-то пошло не так');
    }
  },
);

// Добавляем задержку кода
// await delay(1000);
