import clsx from 'clsx';

import {
  IArchiveShifts,
  IEmployeeProductShift,
  IMonthShifts,
} from '../../../utils/api.interfaces';
import { EmployeeProductShiftList } from '../../../components/lists/employee-product-shift-list/employee-product-shift-list';

import styles from './archive-page.module.css';

const makeShifts = (
  month: number,
  lastDay: number,
  startShiftCode: 1 | 2,
): IEmployeeProductShift[] =>
  Array.from({ length: Math.ceil(lastDay / 2) }, (_, i) => {
    const day = 1 + i * 2;

    return {
      shiftId: `${month}-${day}`,
      date: new Date(2026, month - 1, day),
      shiftCode: i % 2 === 0 ? startShiftCode : 3 - startShiftCode,
    };
  });

const archive: IArchiveShifts = {
  previousMonth: {
    monthName: 'Ноябрь, 2026 г.',
    shifts: makeShifts(11, 29, 1), // 15 смен: 1, 3 … 29 ноября
  },
  currentMonth: {
    monthName: 'Декабрь, 2026 г.',
    shifts: makeShifts(12, 21, 2), // 11 смен: 1, 3 … 21 декабря (по сегодня)
  },
};

export const ArchivePage = () => {
  const months: IMonthShifts[] = [archive.previousMonth, archive.currentMonth];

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
