import clsx from 'clsx';

import { IEmployeeRailway } from '../../../utils/api.interfaces';

import { IconButton } from '../../ui/buttons/icon-button/icon-button';
import { DeleteIcon } from '../../ui/icons/delete/delete';

import styles from './employee-railway-card.module.css';

interface IProps {
  index: number;
  item: IEmployeeRailway;
  className?: string;
  onDelete?: () => void; // делаем опциональной
  isReadOnly?: boolean; // новый флаг
}

export const EmployeeRailwayCard = ({
  index,
  item,
  onDelete,
  isReadOnly,
}: IProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.topContainer}>
        <div className={styles.header}>
          <span className={clsx(styles.index, styles.blue)}>№ {index}</span>
        </div>

        {!isReadOnly && onDelete && (
          <IconButton
            type='button'
            onClick={onDelete}
            className={styles.button}
          >
            <DeleteIcon width={24} height={24} />
          </IconButton>
        )}
      </div>

      <div className={styles.info}>
        <span className={styles.status}>{item.workplaceName}</span>
        <div className={styles.row}>
          <span className={styles.title}>Номер вагона:</span>
          <span className={styles.text}>{item.railwayNumber}</span>
        </div>
      </div>
    </div>
  );
};
