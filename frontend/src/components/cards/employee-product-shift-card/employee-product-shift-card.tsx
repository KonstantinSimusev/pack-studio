import { IEmployeeProductShift } from '../../../utils/api.interfaces';

import styles from './employee-product-shift-card.module.css';

interface IProps {
  item: IEmployeeProductShift;
  onClick: () => void;
}

export const EmployeeProductShiftCard = ({ item, onClick }: IProps) => {
  const day = String(new Date(item.date).getDate()).padStart(2, '0');

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.date}>{day}</span>
        <span className={styles.shiftCode}>Смена {item.shiftCode}</span>
      </div>

      <button type='button' className={styles.button} onClick={onClick}>
        Подробнее
      </button>
    </div>
  );
};
