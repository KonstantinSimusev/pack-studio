import { useContext, useEffect, useState } from 'react';

import {
  validateField,
  validateForm,
  validationRules,
} from '../../../utils/validation';

import { ACTION_LABELS } from '../../../utils/constants';
import { ICreateEmployeeRailway } from '../../../utils/api.interfaces';
import { LayerContext } from '../../../contexts/layer/layerContext';

import { useDispatch, useSelector } from '../../../services/store';

import {
  createEmployeeRailway,
  getEmployeeRailways,
} from '../../../services/slices/employee-railway/actions';

import {
  clearCreateEmployeeRailwayError,
  selectCreateEmployeeRailwayError,
} from '../../../services/slices/employee-railway/slice';

import { Button } from '../../ui/buttons/button/button';
import { Form } from '../../ui/form/form';
import { ServerError } from '../../ui/server-error/server-error';
import { TextInput } from '../../ui/inputs/text-input/text-input';

import styles from './employee-railway-create-form.module.css';

interface IFormData extends Record<string, string> {
  railwayNumber: string;
}

export const EmployeeRailwayCreateForm = () => {
  const {
    selectedActionCode,
    isEmployeeRailwayCreateOpen,
    setIsOverlayOpen,
    setIsEmployeeRailwayCreateOpen,
  } = useContext(LayerContext);

  // подпись строго по типам: Record полон, undefined здесь невозможен
  const actionLabel: string = ACTION_LABELS[selectedActionCode];

  const dispatch = useDispatch();
  const serverError = useSelector(selectCreateEmployeeRailwayError);

  // Состояние для хранения значений полей формы
  const [formData, setFormData] = useState<IFormData>({
    railwayNumber: '',
  });

  // Состояние для хранения ошибок валидации
  const [errors, setErrors] = useState<{ [key: string]: string }>({
    railwayNumber: '',
  });

  useEffect(() => {
    if (isEmployeeRailwayCreateOpen) {
      dispatch(clearCreateEmployeeRailwayError());
    }
  }, [isEmployeeRailwayCreateOpen]);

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
    dispatch(clearCreateEmployeeRailwayError());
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

    // Преобразование данных перед отправкой
    const data: ICreateEmployeeRailway = {
      railwayNumber: Number(formData.railwayNumber),
    };

    try {
      await dispatch(createEmployeeRailway(data)).unwrap();
      await dispatch(getEmployeeRailways()).unwrap();

      setIsEmployeeRailwayCreateOpen(false);
      setIsOverlayOpen(false);

      setFormData({
        railwayNumber: '',
      });

      setErrors({
        railwayNumber: '',
      });
    } catch (error) {
      throw new Error('Что-то пошло не так');
    }
  };

  // Определяем, заблокирована ли кнопка
  const isButtonDisabled =
    Object.values(errors).some(Boolean) || !formData.railwayNumber;

  return (
    <Form
      title={actionLabel}
      onSubmit={handleSubmit}
      className={styles.container}
    >
      <TextInput
        type='text'
        name='railwayNumber'
        label='Номер вагона'
        placeholder='1234'
        value={formData.railwayNumber}
        error={errors.railwayNumber}
        className={styles.input}
        onBlur={handleBlur}
        onChange={handleChange}
      />

      <div className={styles.message}>
        <ServerError text={serverError} />
      </div>

      <Button
        type='submit'
        disabled={isButtonDisabled}
        className={styles.button}
      >
        Сохранить
      </Button>
    </Form>
  );
};
