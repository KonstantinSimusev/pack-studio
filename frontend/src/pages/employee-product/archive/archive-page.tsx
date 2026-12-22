import { useEffect } from 'react';
import clsx from 'clsx';

import { useDispatch, useSelector } from '../../../services/store';
import { getArchiveShifts } from '../../../services/slices/shift/actions';

import {
  clearArchiveShifts,
  selectArchiveShifts,
  selectGetArchiveShiftsError,
  selectIsArchiveShiftsLoaded,
} from '../../../services/slices/shift/slice';

import { EmployeeProductShiftList } from '../../../components/lists/employee-product-shift-list/employee-product-shift-list';

import styles from './archive-page.module.css';

export const ArchivePage = () => {
  const dispatch = useDispatch();
  const archive = useSelector(selectArchiveShifts);
  const error = useSelector(selectGetArchiveShiftsError);

  const isLoaded = useSelector(selectIsArchiveShiftsLoaded);

  // Обновление данных при открытие вкладки браузера вновь
  useEffect(() => {
    dispatch(getArchiveShifts());

    // Мгновенное обновление при возврате на вкладку
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        dispatch(getArchiveShifts());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Очистка при уходе со страницы
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      dispatch(clearArchiveShifts()); // Гарантированно сбросит в null
    };
  }, []);

  // Пока идёт загрузка — лоадер уже показан в App, здесь ничего не рисуем
  if (!isLoaded) {
    return null;
  }

  // Ответ получен (любой исход), но данных нет — пустой экран
  if (!archive) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>{error ?? 'Нет смен в архиве'}</div>
      </div>
    );
  }

  // Оба месяца без смен — показываем заглушку
  if (
    archive.previousMonth.shifts.length === 0 &&
    archive.currentMonth.shifts.length === 0
  ) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>Нет смен в архиве</div>
      </div>
    );
  }

  // Показываем только месяцы, в которых есть смены
  const months = [archive.previousMonth, archive.currentMonth].filter(
    (month) => month.shifts.length > 0,
  );

  return (
    <div className={styles.container}>
      {months.map((month, index) => (
        <div key={month.monthName}>
          <h2
            className={clsx(
              styles.monthTitle,
              index > 0 && styles.bottomContainer,
            )}
          >
            {month.monthName}
          </h2>
          
          <EmployeeProductShiftList list={month.shifts} />
        </div>
      ))}
    </div>
  );
};
