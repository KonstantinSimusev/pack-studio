import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { formatDayShortMonth } from '../../../utils/utils';

import { useDispatch, useSelector } from '../../../services/store';
import { getEmployeeProductShift } from '../../../services/slices/employee-shift/actions';

import {
  clearEmployeeProductShift,
  selectEmployeeProductShift,
  selectGetEmployeeProductShiftError,
  selectIsEmployeeProductShiftLoaded,
} from '../../../services/slices/employee-shift/slice';

import { IconButton } from '../../../components/ui/buttons/icon-button/icon-button';
import { BackIcon } from '../../../components/ui/icons/back/back';

import { EmployeeRailwayInfoCard } from '../../../components/cards/employee-railway-info-card/employee-railway-info-card';
import { EmployeeProductInfoCard } from '../../../components/cards/employee-product-info-card/employee-product-info-card';
import { EmployeeRailwayList } from '../../../components/lists/employee-railway-list/employee-railway-list';
import { EmployeeProductList } from '../../../components/lists/employee-product-list/employee-product-list';

import styles from './employee-product-shift-page.module.css';

export const EmployeeProductShiftPage = () => {
  const { shiftId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const employeeProductShift = useSelector(selectEmployeeProductShift);
  const error = useSelector(selectGetEmployeeProductShiftError);

  const isLoaded = useSelector(selectIsEmployeeProductShiftLoaded);

  useEffect(() => {
    if (shiftId) {
      dispatch(getEmployeeProductShift(shiftId));
    }
  }, [shiftId]);

  // Очистка при уходе со страницы
  useEffect(() => {
    return () => {
      dispatch(clearEmployeeProductShift()); // Гарантированно сбросит в null
    };
  }, []);

  const handleBackClick = () => {
    navigate(-1);
  };

  // Пока идёт загрузка — лоадер уже показан в App, здесь ничего не рисуем
  if (!isLoaded) {
    return null;
  }

  // Ответ получен (любой исход), но данных нет — пустой экран
  if (!employeeProductShift) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>{error ?? 'Смена не найдена'}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div>
        <div className={styles.header}>
          <IconButton
            type='button'
            onClick={handleBackClick}
            className={styles.button}
          >
            <BackIcon className={styles.icon} width={24} height={24} />
          </IconButton>

          <div className={styles.shift}>
            <span>
              {formatDayShortMonth(new Date(employeeProductShift.shiftDate))},
            </span>
            <span>{`см ${employeeProductShift.shiftCode}`},</span>
            <span>{`бр ${employeeProductShift.teamNumber}`}</span>
          </div>
        </div>

        <div>
          {employeeProductShift.products.length === 0 &&
            employeeProductShift.railways.length === 0 && (
              <div className={styles.empty}>
                Нет продукции и вагонов за смену
              </div>
            )}

          {employeeProductShift.products.length > 0 && (
            <EmployeeProductInfoCard list={employeeProductShift.products} />
          )}

          {employeeProductShift.railways.length > 0 && (
            <EmployeeRailwayInfoCard list={employeeProductShift.railways} />
          )}
        </div>
      </div>

      {employeeProductShift.products.length > 0 && (
        <EmployeeProductList list={employeeProductShift.products} />
      )}

      {employeeProductShift.railways.length > 0 && (
        <EmployeeRailwayList list={employeeProductShift.railways} />
      )}
    </div>
  );
};
