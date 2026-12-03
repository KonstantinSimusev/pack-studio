import { useContext } from 'react';

import { IEmployeeRailway } from '../../../utils/api.interfaces';
import { LayerContext } from '../../../contexts/layer/layerContext';
import { EmployeeRailwayCard } from '../../cards/employee-railway-card/employee-railway-card';

import styles from './employee-railway-list.module.css';

interface IProps {
  list: IEmployeeRailway[];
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
    <div className={styles.container}>
      <h2 className={styles.title}>Вагоны</h2>
      <ul className={styles.list}>
        {list.map((item, index) => (
          <li key={item.id} className={styles.product}>
            <EmployeeRailwayCard
              index={list.length - index}
              item={item}
              onDelete={() => onDelete(item.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};
