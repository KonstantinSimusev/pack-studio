import { useContext, useEffect } from 'react';

import {
  ACTION_CODE,
  ACTION_LABELS,
  PROFESSION_CODE,
} from '../../../utils/constants';

import { LayerContext } from '../../../contexts/layer/layerContext';

import { useDispatch, useSelector } from '../../../services/store';
import { getEmployeeProducts } from '../../../services/slices/employee-product/actions';

import { selectProfile } from '../../../services/slices/auth/slice';

import {
  clearCreateEmployeeProductError,
  clearEmployeeProducts,
  selectEmployeeProducts,
  selectGetEmployeeProductsError,
  selectIsEmployeeProductsLoaded,
} from '../../../services/slices/employee-product/slice';

import { EmployeeProductInfoCard } from '../../../components/cards/employee-product-info-card/employee-product-info-card';
import { EmployeeProductList } from '../../../components/lists/employee-product-list/employee-product-list';
import { ScanButton } from '../../../components/ui/buttons/scan-button/scan-button';

import styles from './manual-input-page.module.css';

export const ManualInputPage = () => {
  const {
    setIsOverlayOpen,
    setIsManualInputCreateOpen,
    setIsEmployeeRailwayCreateOpen,
    setSelectedActionCode,
  } = useContext(LayerContext);

  const dispatch = useDispatch();
  const profile = useSelector(selectProfile);
  const employeeProducts = useSelector(selectEmployeeProducts);
  const isLoaded = useSelector(selectIsEmployeeProductsLoaded);
  const isNoAccess = useSelector(selectGetEmployeeProductsError);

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

  // открывает overlay и модалку с формой
  const handleOpenManualInput = (actionCode: string) => {
    setSelectedActionCode(actionCode);
    setIsOverlayOpen(true);
    setIsManualInputCreateOpen(true);
  };

  // открывает overlay и модалку с формой RAILWAY
  const handleOpenEmployeeRailwayManualInput = (actionCode: string) => {
    setSelectedActionCode(actionCode);
    setIsOverlayOpen(true);
    setIsEmployeeRailwayCreateOpen(true);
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
      <div className={styles.buttons}>
        <p className={styles.info}>Нажмите для ручного ввода...</p>
        {profile.professionCode === PROFESSION_CODE.PACKER && (
          <>
            <ScanButton
              actionCode={ACTION_CODE.PACK}
              label={ACTION_LABELS[ACTION_CODE.PACK]}
              onAction={() => handleOpenManualInput(ACTION_CODE.PACK)}
            />

            <ScanButton
              actionCode={ACTION_CODE.REPACK}
              label={ACTION_LABELS[ACTION_CODE.REPACK]}
              onAction={() => handleOpenManualInput(ACTION_CODE.REPACK)}
            />

            <ScanButton
              actionCode={ACTION_CODE.FIX}
              label={ACTION_LABELS[ACTION_CODE.FIX]}
              onAction={() => handleOpenManualInput(ACTION_CODE.FIX)}
            />
          </>
        )}

        {(profile.professionCode === PROFESSION_CODE.LEAD_OPERATOR ||
          profile.professionCode === PROFESSION_CODE.OPERATOR) && (
          <ScanButton
            actionCode={ACTION_CODE.PACK}
            label={ACTION_LABELS[ACTION_CODE.PACK]}
            onAction={() => handleOpenManualInput(ACTION_CODE.PACK)}
          />
        )}

        {profile.professionCode === PROFESSION_CODE.STACKER && (
          <>
            <ScanButton
              actionCode={ACTION_CODE.RAILWAY}
              label={ACTION_LABELS[ACTION_CODE.RAILWAY]}
              onAction={() =>
                handleOpenEmployeeRailwayManualInput(ACTION_CODE.RAILWAY)
              }
            />

            <ScanButton
              actionCode={ACTION_CODE.CASE}
              label={ACTION_LABELS[ACTION_CODE.CASE]}
              onAction={() => handleOpenManualInput(ACTION_CODE.CASE)}
            />
          </>
        )}
      </div>

      <EmployeeProductInfoCard list={employeeProducts ?? []} />
      <EmployeeProductList list={employeeProducts ?? []} />
    </div>
  );
};
