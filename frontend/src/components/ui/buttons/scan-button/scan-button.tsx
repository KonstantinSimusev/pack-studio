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
        actionCode === ACTION_CODE.PACK && styles.packButton,
        actionCode === ACTION_CODE.REPACK && styles.repackButton,
        actionCode === ACTION_CODE.FIX && styles.fixButton,
        actionCode === ACTION_CODE.CASE && styles.caseButton,
        actionCode === ACTION_CODE.RAILWAY && styles.railwayButton,
      )}
      onClick={() => onAction(actionCode)}
    >
      {label}
    </Button>
  );
};
