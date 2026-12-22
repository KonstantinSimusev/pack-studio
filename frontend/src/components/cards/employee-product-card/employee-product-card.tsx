import clsx from 'clsx';

import { ACTION_CODE, getActionLabel } from '../../../utils/constants';
import { IEmployeeProduct } from '../../../utils/api.interfaces';

import { IconButton } from '../../ui/buttons/icon-button/icon-button';
import { DeleteIcon } from '../../ui/icons/delete/delete';

import styles from './employee-product-card.module.css';

interface IProps {
  index: number;
  product: IEmployeeProduct;
  className?: string;
  onDelete?: () => void; // делаем опциональной
  isReadOnly?: boolean; // новый флаг
}

export const EmployeeProductCard = ({
  index,
  product,
  onDelete,
  isReadOnly,
}: IProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.topContainer}>
        <div className={styles.header}>
          <span
            className={clsx(
              styles.index,
              product.actionCode === ACTION_CODE.OUTSIDE_PACK && styles.blue,
              product.actionCode === ACTION_CODE.INSIDE_PACK && styles.blue,
              product.actionCode === ACTION_CODE.REPACK && styles.red,
              product.actionCode === ACTION_CODE.FIX_PALLET && styles.yellow,
              product.actionCode === ACTION_CODE.BAG_CASE && styles.yellow,
              product.actionCode === ACTION_CODE.FIX_RAILWAY && styles.blue,
            )}
          >
            № {index}
          </span>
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
        <div className={styles.row}>
          <span className={styles.title}>Плавка:</span>
          <span className={styles.text}>{product.heatNumber}</span>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.row}>
            <span className={styles.title}>Партия:</span>
            <span className={styles.text}>{product.partyNumber}</span>
          </div>

          <span className={styles.status}>
            {getActionLabel(product.actionCode)}
          </span>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.row}>
            <span className={styles.title}>Номер:</span>
            <span className={styles.text}>{product.productNumber}</span>
          </div>

          <span className={styles.status}>{product.workplaceName}</span>
        </div>
      </div>
    </div>
  );
};
