import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { formatDayShortMonth } from '../../../utils/utils';

// import { useSelector } from '../../../services/store';

// import { selectShift } from '../../../services/slices/shift/slice';

import { IconButton } from '../../../components/ui/buttons/icon-button/icon-button';
import { BackIcon } from '../../../components/ui/icons/back/back';

import styles from './employee-product-shift-page.module.css';
import { EmployeeRailwayInfoCard } from '../../../components/cards/employee-railway-info-card/employee-railway-info-card';
import { EmployeeProductInfoCard } from '../../../components/cards/employee-product-info-card/employee-product-info-card';
import { EmployeeRailwayList } from '../../../components/lists/employee-railway-list/employee-railway-list';
import { EmployeeProductList } from '../../../components/lists/employee-product-list/employee-product-list';
import {
  IEmployeeProduct,
  IEmployeeRailway,
} from '../../../utils/api.interfaces';
import { ACTION_CODE } from '../../../utils/constants';

// Мок: вагоны — 7-значные номера, рабочие места как на производстве
const makeRailways = (count: number): IEmployeeRailway[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `railway-${i + 1}`,
    workplaceName: i % 2 === 0 ? 'лур' : 'мп',
    railwayNumber: 6100000 + i * 713,
  }));

// Мок: продукция — по одному блоку на каждый вид работ,
// чтобы увидеть полную картину
const makeProducts = (): IEmployeeProduct[] => {
  const actions: { code: string; name: string; workplace: string }[] = [
    { code: ACTION_CODE.OUTSIDE_PACK, name: 'упаковка тп', workplace: 'тп' },
    { code: ACTION_CODE.OUTSIDE_PACK, name: 'упаковка тп', workplace: 'тп' },
    {
      code: ACTION_CODE.INSIDE_PACK,
      name: 'межцеховая передача',
      workplace: 'лур',
    },
    {
      code: ACTION_CODE.INSIDE_PACK,
      name: 'межцеховая передача',
      workplace: 'лур',
    },
    { code: ACTION_CODE.REPACK, name: 'переупаковка', workplace: 'мп' },
    { code: ACTION_CODE.REPACK, name: 'переупаковка', workplace: 'мп' },
    {
      code: ACTION_CODE.FIX_PALLET,
      name: 'припаковка поддонов',
      workplace: 'мп',
    },
    { code: ACTION_CODE.BAG_CASE, name: 'установка чехлов', workplace: 'мп' },
  ];

  return actions.map((action, i) => ({
    id: `product-${i + 1}`,
    actionCode: action.code,
    heatNumber: 48200 + i * 3,
    partyNumber: 1200 + i,
    productNumber: 1 + i,
    workplaceName: action.workplace,
  }));
};

const employeeRailways: IEmployeeRailway[] = makeRailways(4);
const employeeProducts: IEmployeeProduct[] = makeProducts();

export const EmployeeProductShiftPage = () => {
  // const { shiftId } = useParams();
  const navigate = useNavigate();
  // const dispatch = useDispatch();

  // const shift = useSelector(selectShift);

  useEffect(() => {
    // if (shiftId) {
    // dispatch(getShiftById(shiftId));
    // }
  }, []);

  // Очистка при уходе со страницы
  useEffect(() => {
    return () => {
      // dispatch(clearShift());
      // dispatch(clearCreateEmployeeShift());
    };
  }, []);

  const handleBackClick = () => {
    navigate(-1);
  };

  return (
    <div className={styles.container}>
      <div>
        <div className={styles.header}>
          <IconButton
            type='button'
            onClick={handleBackClick}
            className={styles.button}
          >
            <BackIcon className={styles.icon} width={24} height={24} />
          </IconButton>

          <div className={styles.shift}>
            <span>{formatDayShortMonth(new Date('2026-12-22'))},</span>
            <span>{`см ${1}`},</span>
            <span>{`бр ${3}`}</span>
          </div>
        </div>

        <div>
          {employeeProducts && employeeProducts.length > 0 && (
            <EmployeeProductInfoCard list={employeeProducts} />
          )}

          {employeeRailways && employeeRailways.length > 0 && (
            <EmployeeRailwayInfoCard list={employeeRailways} />
          )}
        </div>
      </div>

      {employeeProducts && employeeProducts.length > 0 && (
        <EmployeeProductList list={employeeProducts} />
      )}

      {employeeRailways && employeeRailways.length > 0 && (
        <EmployeeRailwayList list={employeeRailways} />
      )}
    </div>
  );
};
