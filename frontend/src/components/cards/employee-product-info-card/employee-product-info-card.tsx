import clsx from 'clsx';

import { ACTION_CODE, SUMMARY_ITEMS_CONFIG } from '../../../utils/constants';
import { IEmployeeProduct } from '../../../utils/api.interfaces';

import styles from './employee-product-info-card.module.css';

interface IProps {
  list: IEmployeeProduct[];
}

export const EmployeeProductInfoCard = ({ list }: IProps) => {
  const counts = list.reduce(
    (acc, item) => {
      acc[item.actionCode] = (acc[item.actionCode] ?? 0) + 1;
      return acc;
    },

    Object.values(ACTION_CODE).reduce(
      (acc, code) => ({ ...acc, [code]: 0 }),
      {} as Record<string, number>,
    ),
  );

  const summaryItems = SUMMARY_ITEMS_CONFIG.map((item) => ({
    ...item,
    value: counts[item.actionCode],
  }));

  return (
    <div className={styles.summary}>
      {summaryItems.map(
        (item) =>
          item.value > 0 && (
            <div
              key={item.actionCode}
              className={clsx(
                styles.summaryItem,
                item.actionCode === ACTION_CODE.OUTSIDE_PACK && styles.blue,
                item.actionCode === ACTION_CODE.INSIDE_PACK && styles.blue,
                item.actionCode === ACTION_CODE.REPACK && styles.red,
                item.actionCode === ACTION_CODE.FIX_PALLET && styles.yellow,
                item.actionCode === ACTION_CODE.BAG_CASE && styles.yellow,
                item.actionCode === ACTION_CODE.FIX_RAILWAY && styles.blue,
              )}
            >
              <span className={styles.label}>{item.label}:</span>
              <span className={styles.summaryValue}>{item.value}</span>
            </div>
          ),
      )}
    </div>
  );
};
