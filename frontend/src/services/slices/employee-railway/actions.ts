import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  ICreateEmployeeRailway,
  IEmployeeRailway,
  ISuccess,
} from '../../../utils/api.interfaces';

import {
  createEmployeeRailwayApi,
  deleteEmployeeRailwayApi,
  getEmployeeRailwaysApi,
} from '../../../utils/api/employee-railway.api';
// import { delay } from '../../../utils/utils';

export const createEmployeeRailway = createAsyncThunk<
  ISuccess,
  ICreateEmployeeRailway
>(
  'employeeRailways/create',
  async (data: ICreateEmployeeRailway): Promise<ISuccess> => {
    try {
      const response = await createEmployeeRailwayApi(data);
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error; // передаём точное сообщение от бэкенда
      }

      throw new Error('Что-то пошло не так');
    }
  },
);

export const getEmployeeRailways = createAsyncThunk<IEmployeeRailway[]>(
  'employeeRailways/getAll',
  async (): Promise<IEmployeeRailway[]> => {
    try {
      const response = await getEmployeeRailwaysApi();
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error; // передаём точное сообщение от бэкенда
      }

      throw new Error('Что-то пошло не так');
    }
  },
);

export const deleteEmployeeRailway = createAsyncThunk<ISuccess, string>(
  'employeeRailways/delete',
  async (id: string): Promise<ISuccess> => {
    try {
      const response = await deleteEmployeeRailwayApi(id);
      // await delay(1000);
      return response;
    } catch (error) {
      // await delay(1000);
      if (error instanceof Error) {
        throw error; // передаём точное сообщение от бэкенда
      }

      throw new Error('Что-то пошло не так');
    }
  },
);
