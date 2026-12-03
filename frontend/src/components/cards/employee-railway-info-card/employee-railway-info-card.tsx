import clsx from 'clsx';

import { IEmployeeRailway } from '../../../utils/api.interfaces';

import styles from './employee-railway-info-card.module.css';

interface IProps {
  list: IEmployeeRailway[];
}

export const EmployeeRailwayInfoCard = ({ list }: IProps) => {
  if (list.length === 0) return null;

  return (
    <div className={styles.summary}>
      <div className={clsx(styles.summaryItem, styles.blue)}>
        <span className={styles.label}>Раскреплено вагонов:</span>
        <span className={styles.summaryValue}>{list.length}</span>
      </div>
    </div>
  );
};
