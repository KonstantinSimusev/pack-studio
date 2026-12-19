import type { IDetectedBarcode } from '@yudiel/react-qr-scanner';
import { useEffect, useState } from 'react';

import { parseLabel } from '../../../utils/utils';
import {
  ACTION_CODE,
  ACTION_LABELS,
  INSIDE_PACK_WORKPLACE_NAME,
  PROFESSION_CODE,
} from '../../../utils/constants';

import { useDispatch, useSelector } from '../../../services/store';

import {
  createEmployeeProduct,
  getEmployeeProducts,
} from '../../../services/slices/employee-product/actions';

import { selectProfile } from '../../../services/slices/auth/slice';

import {
  clearCreateEmployeeProductError,
  clearEmployeeProducts,
  selectCreateEmployeeProductError,
  selectEmployeeProducts,
  selectGetEmployeeProductsError,
  selectIsEmployeeProductsLoaded,
} from '../../../services/slices/employee-product/slice';

import { Button } from '../../../components/ui/buttons/button/button';
import { EmployeeProductList } from '../../../components/lists/employee-product-list/employee-product-list';
import { EmployeeProductInfoCard } from '../../../components/cards/employee-product-info-card/employee-product-info-card';
import { LazyScanner } from '../../../components/scanner/scanner';
import { ScanButton } from '../../../components/ui/buttons/scan-button/scan-button';

import styles from './scan-page.module.css';

export const ScanPage = () => {
  const dispatch = useDispatch();
  const profile = useSelector(selectProfile);
  const employeeProducts = useSelector(selectEmployeeProducts);
  const isLoaded = useSelector(selectIsEmployeeProductsLoaded);
  const isNoAccess = useSelector(selectGetEmployeeProductsError);

  const serverCreateEmployeeProductError = useSelector(
    selectCreateEmployeeProductError,
  );

  const [scannerOpen, setScannerOpen] = useState(false);
  const [action, setAction] = useState<string>();
  const [isProcessing, setIsProcessing] = useState(false);

  // Обновление данных при открытии вкладки браузера вновь
  useEffect(() => {
    dispatch(getEmployeeProducts());

    // Мгновенное обновление при возврате на вкладку
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        dispatch(getEmployeeProducts());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Очистка при уходе со страницы
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      dispatch(clearEmployeeProducts());
      dispatch(clearCreateEmployeeProductError());
    };
  }, []);

  const handleScan = (actionCode: string) => {
    dispatch(clearCreateEmployeeProductError());
    setAction(actionCode);
    setScannerOpen(true);
  };

  const handleCloseScanner = () => setScannerOpen(false);

  const handleQrScanned = async (codes: IDetectedBarcode[]) => {
    if (isProcessing) return; // страховка на случай гонки состояний

    const label = parseLabel(codes[0]?.rawValue ?? '');
    if (!label || !label.productNumber) return;

    const actionCode = action as string;

    setIsProcessing(true);
    try {
      await dispatch(
        createEmployeeProduct({
          actionCode,
          heatNumber: label.heatNumber,
          partyNumber: label.partyNumber,
          productNumber: label.productNumber,
        }),
      ).unwrap();

      await dispatch(getEmployeeProducts()).unwrap();

      handleCloseScanner(); // сканер размонтируется — пауза снимается сама
    } finally {
      setIsProcessing(false);
    }
  };

  // Пока идёт загрузка — лоадер уже показан в App, здесь ничего не рисуем
  if (!isLoaded) {
    return null;
  }

  if (isNoAccess) {
    return <div className={styles.isNoAccess}>{isNoAccess}</div>;
  }

  if (!profile) {
    return null; // или <Loader /> / заглушку «Профиль не загружен»
  }

  return (
    <div className={styles.container}>
      {scannerOpen ? (
        <div className={styles.scannerWrapper}>
          <LazyScanner onScan={handleQrScanned} />

          <div className={styles.message}>
            {serverCreateEmployeeProductError && (
              <p className={styles.error}>{serverCreateEmployeeProductError}</p>
            )}
          </div>

          <Button
            type='button'
            className={styles.button}
            onClick={handleCloseScanner}
          >
            Закрыть
          </Button>
        </div>
      ) : (
        <>
          <div className={styles.buttons}>
            <p className={styles.info}>Нажмите для сканирования...</p>
            {profile.professionCode === PROFESSION_CODE.PACKER && (
              <>
                <ScanButton
                  actionCode={ACTION_CODE.OUTSIDE_PACK}
                  label={ACTION_LABELS[ACTION_CODE.OUTSIDE_PACK]}
                  onAction={() => handleScan(ACTION_CODE.OUTSIDE_PACK)}
                />

                <ScanButton
                  actionCode={ACTION_CODE.REPACK}
                  label={ACTION_LABELS[ACTION_CODE.REPACK]}
                  onAction={() => handleScan(ACTION_CODE.REPACK)}
                />

                <ScanButton
                  actionCode={ACTION_CODE.FIX_PALLET}
                  label={ACTION_LABELS[ACTION_CODE.FIX_PALLET]}
                  onAction={() => handleScan(ACTION_CODE.FIX_PALLET)}
                />

                {profile.workplaceName === INSIDE_PACK_WORKPLACE_NAME && (
                  <ScanButton
                    actionCode={ACTION_CODE.INSIDE_PACK}
                    label={ACTION_LABELS[ACTION_CODE.INSIDE_PACK]}
                    onAction={() => handleScan(ACTION_CODE.INSIDE_PACK)}
                  />
                )}
              </>
            )}

            {(profile.professionCode === PROFESSION_CODE.LEAD_OPERATOR ||
              profile.professionCode === PROFESSION_CODE.OPERATOR) && (
              <ScanButton
                actionCode={ACTION_CODE.OUTSIDE_PACK}
                label={ACTION_LABELS[ACTION_CODE.OUTSIDE_PACK]}
                onAction={() => handleScan(ACTION_CODE.OUTSIDE_PACK)}
              />
            )}

            {profile.professionCode === PROFESSION_CODE.STACKER && (
              <ScanButton
                actionCode={ACTION_CODE.BAG_CASE}
                label={ACTION_LABELS[ACTION_CODE.BAG_CASE]}
                onAction={() => handleScan(ACTION_CODE.BAG_CASE)}
              />
            )}
          </div>

          {employeeProducts && employeeProducts.length > 0 && (
            <EmployeeProductInfoCard list={employeeProducts} />
          )}

          {employeeProducts && employeeProducts.length > 0 && (
            <EmployeeProductList list={employeeProducts} />
          )}
        </>
      )}
    </div>
  );
};
