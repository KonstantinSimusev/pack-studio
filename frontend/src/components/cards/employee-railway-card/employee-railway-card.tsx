import clsx from 'clsx';

import { IEmployeeRailway } from '../../../utils/api.interfaces';

import { IconButton } from '../../ui/buttons/icon-button/icon-button';
import { DeleteIcon } from '../../ui/icons/delete/delete';

import styles from './employee-railway-card.module.css';

interface IProps {
  index: number;
  employeeRailway: IEmployeeRailway;
  className?: string;
  onDelete: () => void;
}

export const EmployeeRailwayCard = ({
  index,
  employeeRailway,
  onDelete,
}: IProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.topContainer}>
        <div className={styles.header}>
          <span className={clsx(styles.index, styles.blue)}>№ {index}</span>
        </div>

        <IconButton type='button' onClick={onDelete} className={styles.button}>
          <DeleteIcon width={24} height={24} />
        </IconButton>
      </div>

      <div className={styles.info}>
        <div className={styles.row}>
          <span className={styles.title}>Номер вагона:</span>
          <span className={styles.text}>{employeeRailway.railwayNumber}</span>
        </div>
      </div>
    </div>
  );
};
