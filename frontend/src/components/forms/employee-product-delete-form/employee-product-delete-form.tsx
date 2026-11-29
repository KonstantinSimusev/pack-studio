import { useContext, useEffect } from 'react';

import { LayerContext } from '../../../contexts/layer/layerContext';
import { useDispatch, useSelector } from '../../../services/store';

import {
  deleteEmployeeProduct,
  getEmployeeProducts,
} from '../../../services/slices/employee-product/actions';

import {
  clearDeleteEmployeeProductError,
  selectDeleteEmployeeProductError,
} from '../../../services/slices/employee-product/slice';

import { Button } from '../../ui/buttons/button/button';
import { Form } from '../../ui/form/form';
import { ServerError } from '../../ui/server-error/server-error';

import styles from './employee-product-delete-form.module.css';

export const EmployeeProductDeleteForm = () => {
  const {
    selectedId,
    isEmployeeProductDeleteOpen,
    setIsOverlayOpen,
    setIsEmployeeProductDeleteOpen,
  } = useContext(LayerContext);

  const dispatch = useDispatch();
  const serverError = useSelector(selectDeleteEmployeeProductError);

  useEffect(() => {
    if (isEmployeeProductDeleteOpen) {
      dispatch(clearDeleteEmployeeProductError());
    }
  }, [isEmployeeProductDeleteOpen]);

  const handleDeleteClick = async () => {
    await dispatch(deleteEmployeeProduct(selectedId)).unwrap();
    await dispatch(getEmployeeProducts()).unwrap();

    // Очищаем состояние оверлеев и модальных окон
    setIsOverlayOpen(false);
    setIsEmployeeProductDeleteOpen(false);
  };

  const handleReturnClick = () => {
    setIsOverlayOpen(false);
    setIsEmployeeProductDeleteOpen(false);
  };

  return (
    <Form title='Удалить рулон?' className={styles.title}>
      <div className={styles.message}>
        <ServerError text={serverError} />
      </div>

      <div className={styles.buttons__wrapper}>
        <Button
          type='button'
          onClick={handleDeleteClick}
          className={styles.button__ok}
        >
          Да
        </Button>

        <Button
          type='button'
          onClick={handleReturnClick}
          className={styles.button__return}
        >
          Отменить
        </Button>
      </div>
    </Form>
  );
};
