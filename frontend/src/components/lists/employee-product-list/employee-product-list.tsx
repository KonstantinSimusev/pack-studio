import { useContext } from 'react';

import { IEmployeeProduct } from '../../../utils/api.interfaces';
import { LayerContext } from '../../../contexts/layer/layerContext';
import { EmployeeProductCard } from '../../cards/employee-product-card/employee-product-card';

import styles from './employee-product-list.module.css';

interface IProps {
  list: IEmployeeProduct[];
}

export const EmployeeProductList = ({ list }: IProps) => {
  const { setSelectedId, setIsOverlayOpen, setIsEmployeeProductDeleteOpen } =
    useContext(LayerContext);

  const onDelete = (id: string) => {
    if (id) {
      setSelectedId(id);
    }

    setIsOverlayOpen(true);
    setIsEmployeeProductDeleteOpen(true);
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Рулоны</h2>
      <ul className={styles.list}>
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
    </div>
  );
};
