import { ShiftSearchForm } from '../../../components/forms/shift-search-form/shift-search-form';

import styles from './packing-report-page.module.css';

export const PackingReportPage = () => {
  return (
    <div className={styles.container}>
      <ShiftSearchForm />
    </div>
  );
};
