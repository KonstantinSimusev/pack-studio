import { BASE_PATH } from '../api.config';

import {
  IAddSuccess,
  ICreateEmployeeShift,
  IEmployeeProductShiftDetail,
  ISuccess,
  IUpdateEmployeeShift,
} from '../api.interfaces';

export const createEmployeeShiftApi = async (
  data: ICreateEmployeeShift,
): Promise<IAddSuccess> => {
  try {
    const response = await fetch(`${BASE_PATH}/employee-shift-management`, {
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

export const updateEmployeeShiftApi = async (
  data: IUpdateEmployeeShift,
): Promise<ISuccess> => {
  try {
    const response = await fetch(`${BASE_PATH}/employee-shift-management`, {
      method: 'PUT',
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

export const deleteEmployeeShiftApi = async (id: string): Promise<ISuccess> => {
  try {
    const url = `${BASE_PATH}/employee-shift/${id}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json;charset=utf-8',
      },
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

// Employee Product Shift Page: смена работника по id смены —
// продукция и вагоны за смену
export const getEmployeeProductShiftApi = async (
  id: string,
): Promise<IEmployeeProductShiftDetail> => {
  try {
    const url = `${BASE_PATH}/employee-shift/${id}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json;charset=utf-8',
      },
      credentials: 'include', // Важно добавить эту строку
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    // Правильно парсим JSON и возвращаем объект
    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Что-то пошло не так');
  }
};
