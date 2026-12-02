import { useContext } from 'react';

import { IEmployeeProduct } from '../../../utils/api.interfaces';
import { LayerContext } from '../../../contexts/layer/layerContext';
import { EmployeeProductCard } from '../../cards/employee-product-card/employee-product-card';

import styles from './employee-railway-list.module.css';

interface IProps {
  list: IEmployeeProduct[];
}

export const EmployeeRailwayList = ({ list }: IProps) => {
  const { setSelectedId, setIsOverlayOpen, setIsEmployeeRailwayDeleteOpen } =
    useContext(LayerContext);

  const onDelete = (id: string) => {
    if (id) {
      setSelectedId(id);
    }

    setIsOverlayOpen(true);
    setIsEmployeeRailwayDeleteOpen(true);
  };

  return (
    <ul className={styles.productList}>
      {list.map((item, index) => (
        <li key={item.id} className={styles.product}>
          <EmployeeProductCard
            index={list.length - index}
            product={item}
            onDelete={() => onDelete(item.id)}
          />
        </li>
      ))}
    </ul>
  );
};
