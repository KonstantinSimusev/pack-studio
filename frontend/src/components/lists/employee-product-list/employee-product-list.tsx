import { useContext } from 'react';
import { useLocation } from 'react-router-dom';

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

  const location = useLocation();
  const isArchivePage = location.pathname.startsWith('/archive');

  const onDelete = (id: string) => {
    if (id) {
      setSelectedId(id);
    }

    setIsOverlayOpen(true);
    setIsEmployeeProductDeleteOpen(true);
  };

  return (
    <ul className={styles.list}>
      {list.map((item, index) => (
        <li key={item.id} className={styles.product}>
          <EmployeeProductCard
            index={list.length - index}
            product={item}
            onDelete={() => onDelete(item.id)}
            isReadOnly={isArchivePage}
          />
        </li>
      ))}
    </ul>
  );
};
