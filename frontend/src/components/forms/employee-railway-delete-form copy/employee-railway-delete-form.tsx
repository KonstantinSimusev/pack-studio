import { useContext, useEffect } from 'react';

import { LayerContext } from '../../../contexts/layer/layerContext';
// import { useDispatch, useSelector } from '../../../services/store';

// import {
//   deleteEmployeeProduct,
//   getEmployeeProducts,
// } from '../../../services/slices/employee-product/actions';

// import {
//   clearDeleteEmployeeProductError,
//   selectDeleteEmployeeProductError,
// } from '../../../services/slices/employee-product/slice';

import { Button } from '../../ui/buttons/button/button';
import { Form } from '../../ui/form/form';
// import { ServerError } from '../../ui/server-error/server-error';

import styles from './employee-railway-delete-form.module.css';

export const EmployeeRailwayDeleteForm = () => {
  const {
    // selectedId,
    isEmployeeRailwayDeleteOpen,
    setIsOverlayOpen,
    setIsEmployeeRailwayDeleteOpen,
  } = useContext(LayerContext);

  // const dispatch = useDispatch();
  // const serverError = useSelector(selectDeleteEmployeeProductError);

  useEffect(() => {
    if (isEmployeeRailwayDeleteOpen) {
      // dispatch(clearDeleteEmployeeProductError());
    }
  }, [isEmployeeRailwayDeleteOpen]);

  const handleDeleteClick = async () => {
    // await dispatch(deleteEmployeeProduct(selectedId)).unwrap();
    // await dispatch(getEmployeeProducts()).unwrap();

    // Очищаем состояние оверлеев и модальных окон
    setIsOverlayOpen(false);
    setIsEmployeeRailwayDeleteOpen(false);
  };

  const handleReturnClick = () => {
    setIsOverlayOpen(false);
    setIsEmployeeRailwayDeleteOpen(false);
  };

  return (
    <Form title='Удалить вагон?' className={styles.title}>
      <div className={styles.message}>
        {/* <ServerError text={serverError} /> */}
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
