import clsx from 'clsx';

import { ACTION_CODE } from '../../../../utils/constants';
import { Button } from '../button/button';

import styles from './scan-button.module.css';

interface IProps {
  actionCode: string;
  label: string;
  onAction: (actionCode: string) => void;
}

export const ScanButton = ({ actionCode, label, onAction }: IProps) => {
  return (
    <Button
      type='button'
      className={clsx(
        actionCode === ACTION_CODE.OUTSIDE_PACK && styles.packButton,
        actionCode === ACTION_CODE.INSIDE_PACK && styles.packButton,
        actionCode === ACTION_CODE.REPACK && styles.repackButton,
        actionCode === ACTION_CODE.FIX_PALLET && styles.fixButton,
        actionCode === ACTION_CODE.BAG_CASE && styles.caseButton,
        actionCode === ACTION_CODE.FIX_RAILWAY && styles.railwayButton,
      )}
      onClick={() => onAction(actionCode)}
    >
      {label}
    </Button>
  );
};
