import { BASE_PATH } from '../api.config';
import { ISearchShift } from '../api.interfaces';

export const downloadExcelShiftReportApi = async (
  shiftId: string,
): Promise<Blob> => {
  try {
    const response = await fetch(`${BASE_PATH}/excel/reports/${shiftId}`, {
      method: 'GET',
      credentials: 'include', // Важно для работы с cookie
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    // Возвращаем Blob с содержимым файла
    return await response.blob();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Что-то пошло не так');
  }
};

export const downloadExcelEmployeeProductsReportApi = async (
  data: ISearchShift,
): Promise<Blob> => {
  try {
    const params = new URLSearchParams({
      date: data.date,
      shiftCode: String(data.shiftCode),
      teamNumber: String(data.teamNumber),
    });

    const response = await fetch(
      `${BASE_PATH}/excel/employee-products?${params}`,
      {
        method: 'GET',
        credentials: 'include', // Важно для работы с cookie
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    // Возвращаем Blob с содержимым файла
    return await response.blob();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Что-то пошло не так');
  }
};
