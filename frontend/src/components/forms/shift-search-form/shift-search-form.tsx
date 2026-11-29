import { useEffect, useState } from 'react';

import {
  SHIFT_CODE_OPTIONS,
  SHIFT_SEARCH_DATE_OPTIONS,
  TEAM_OPTIONS,
} from '../../../utils/constants';

import {
  validateField,
  validateForm,
  validationRules,
} from '../../../utils/validation';

import { ISearchShift } from '../../../utils/api.interfaces';
import { useDispatch, useSelector } from '../../../services/store';

import { downloadExcelEmployeeProductsReport } from '../../../services/slices/excel/actions';

import {
  clearProductsReportDownloadError,
  selectProductsReportDownloadError,
} from '../../../services/slices/excel/slice';

import { Button } from '../../ui/buttons/button/button';
import { Form } from '../../ui/form/form';
import { ServerError } from '../../ui/server-error/server-error';
import { SelectInput } from '../../ui/inputs/select-input/select-input';

import styles from './shift-search-form.module.css';

interface IFormData extends Record<string, string> {
  date: string;
  shiftCode: string;
  teamNumber: string;
}

export const ShiftSearchForm = () => {
  const dispatch = useDispatch();
  const serverError = useSelector(selectProductsReportDownloadError);

  // Состояние для хранения значений полей формы
  const [formData, setFormData] = useState<IFormData>({
    date: '',
    shiftCode: '',
    teamNumber: '',
  });

  // Состояние для хранения ошибок валидации
  const [errors, setErrors] = useState<{ [key: string]: string }>({
    date: '',
    shiftCode: '',
    teamNumber: '',
  });

  useEffect(() => {
    dispatch(clearProductsReportDownloadError());
  }, []);

  // Обработчик изменения поля ввода
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    // Обновляем данные формы
    setFormData({
      ...formData,
      [name]: value,
    });

    // Сбрасываем ошибку при начале ввода
    setErrors({
      ...errors,
      [name]: '',
    });

    // Очищаем ошибки с сервера
    dispatch(clearProductsReportDownloadError());
  };

  // Обработчик потери фокуса для валидации
  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    // Получаем ошибку валидации для поля
    const validationError = validateField(name, value, validationRules);

    // Обновляем состояние ошибок
    setErrors({
      ...errors,
      [name]: validationError || '',
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Валидируем всю форму
    const formErrors = validateForm(formData, validationRules);

    // Сохраняем все ошибки в состояние
    setErrors(formErrors);

    // Если форма невалидна, выход
    if (Object.keys(formErrors).length > 0) {
      return;
    }

    const data: ISearchShift = {
      date: formData.date,
      shiftCode: Number(formData.shiftCode),
      teamNumber: Number(formData.teamNumber),
    };

    await dispatch(downloadExcelEmployeeProductsReport(data)).unwrap();

    setFormData({ date: '', shiftCode: '', teamNumber: '' });
    setErrors({ date: '', shiftCode: '', teamNumber: '' });
  };

  // Определяем, заблокирована ли кнопка
  const isButtonDisabled =
    Object.values(errors).some(Boolean) ||
    !formData.date ||
    !formData.shiftCode ||
    !formData.teamNumber;

  return (
    <Form title='Поиск смены' onSubmit={handleSubmit} className={styles.container}>
      <SelectInput
        name='date'
        value={formData.date}
        label='Дата'
        options={SHIFT_SEARCH_DATE_OPTIONS}
        className={styles.input}
        error={errors.date}
        onChange={handleChange}
        onBlur={handleBlur}
      />

      <SelectInput
        name='shiftCode'
        value={formData.shiftCode}
        label='Смена'
        options={SHIFT_CODE_OPTIONS}
        error={errors.shiftCode}
        onChange={handleChange}
        onBlur={handleBlur}
      />

      <SelectInput
        name='teamNumber'
        value={formData.teamNumber}
        label='Бригада'
        options={TEAM_OPTIONS}
        error={errors.teamNumber}
        onChange={handleChange}
        onBlur={handleBlur}
      />

      <div className={styles.message}>
        <ServerError text={serverError} />
      </div>

      <Button
        type='submit'
        disabled={isButtonDisabled}
        className={styles.button}
      >
        Скачать отчёт
      </Button>
    </Form>
  );
};
