import { BASE_PATH } from '../api.config';

import {
  ICreateEmployeeRailway,
  IEmployeeRailway,
  ISuccess,
} from '../api.interfaces';

export const createEmployeeRailwayApi = async (
  data: ICreateEmployeeRailway,
): Promise<ISuccess> => {
  try {
    const response = await fetch(`${BASE_PATH}/employee-railway-management`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json;charset=utf-8',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Что-то пошло не так');
  }
};

export const getEmployeeRailwaysApi = async (): Promise<IEmployeeRailway[]> => {
  try {
    const response = await fetch(`${BASE_PATH}/employee-railway-management`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Что-то пошло не так');
  }
};

export const deleteEmployeeRailwayApi = async (
  id: string,
): Promise<ISuccess> => {
  try {
    const response = await fetch(`${BASE_PATH}/employee-railway/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Что-то пошло не так');
  }
};
