import { useContext, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';

import clsx from 'clsx';

import { LayerContext } from '../contexts/layer/layerContext';
import { ProtectedRoute } from '../components/protected-route/protected-route';
import { useLoaderWithDelay } from '../hooks/use-loader-with-delay';

import { useDispatch, useSelector } from '../components/../services/store';

import { checkAccessToken } from '../components/../services/slices/auth/actions';

import { selectIsAuthLoading } from '../services/slices/auth/slice';
import { selectIsUpdateAccountLoading } from '../services/slices/account/slice';

import {
  selectIsCreateEmployeeLoading,
  selectIsDeleteEmployeeLoading,
  selectIsSearchEmployeeLoading,
  selectIsUpdateEmployeeLoading,
} from '../services/slices/employee/slice';

import {
  selectIsCreateShiftLoading,
  selectIsGetArchiveShiftsLoading,
  selectIsGetLastShiftLoading,
  selectIsGetLastShiftReportsLoading,
  selectIsGetShiftLoading,
} from '../services/slices/shift/slice';

import {
  selectIsCreateEmployeeShiftLoading,
  selectIsDeleteEmployeeShiftLoading,
  selectIsGetEmployeeProductShiftLoading,
  selectIsUpdateEmployeeShiftLoading,
} from '../services/slices/employee-shift/slice';

import { selectIsUpdateReportLoading } from '../services/slices/report/slice';

import {
  selectIsGetAbsenceSummaryLoading,
  selectIsGetHomeTeamsLoading,
  selectIsGetLastShiftWithChartReportLoading,
} from '../services/slices/dashboard/slice';

import {
  selectIsProductsReportDownloading,
  selectIsShiftReportDownloading,
} from '../services/slices/excel/slice';

import {
  selectIsCreateEmployeeProductLoading,
  selectIsDeleteEmployeeProductLoading,
  selectIsGetEmployeeProductsLoading,
} from '../services/slices/employee-product/slice';

import {
  selectIsCreateEmployeeRailwayLoading,
  selectIsGetEmployeeRailwaysLoading,
  selectIsDeleteEmployeeRailwayLoading,
} from '../services/slices/employee-railway/slice';

import { ArchivePage } from '../pages/employee-product/archive/archive-page';
import { DefaultPage } from '../pages/default/default-page';
import { HomePage } from '../pages/home/home-page';
import { EmployeePage } from '../pages/employee/employee-page';
import { EmployeeProductShiftPage } from '../pages/employee-product/employee-product-shift/employee-product-shift-page';
import { ManualInputPage } from '../pages/employee-product/manual-input/manual-input-page';
import { NotFoundPage } from '../pages/not-found/not-found-page';
import { PackingReportPage } from '../pages/employee-product/packing-report/packing-report-page';
import { ProductionPage } from '../pages/master/production/production-page';
import { ResiduePage } from '../pages/master/residue/residue-page';
import { ScanPage } from '../pages/employee-product/scan/scan-page';
import { ShiftPage } from '../pages/master/shift/shift-page';
import { ShipmentPage } from '../pages/master/shipment/shipment-page';
import { TeamShiftPage } from '../pages/team/team-shift-page';
import { TimesheetPage } from '../pages/master/timesheet/timesheet-page';

import { BlockingLoader } from '../components/ui/blocking-loader/blocking-loader';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';
import { Modal } from '../components/ui/modal/modal';
import { Overlay } from '../components/ui/overlay/overlay';

import { AccountInfoForm } from '../components/forms/account-info-form/account-info-form';
import { EmployeeAddForm } from '../components/forms/employee-add-form/employee-add-form';
import { EmployeeCreateForm } from '../components/forms/employee-create-form/employee-create-form';
import { EmployeeDeleteForm } from '../components/forms/employee-delete-form/employee-delete-form';
import { EmployeeEditForm } from '../components/forms/employee-edit-form/employee-edit-form';
import { EmployeeProductDeleteForm } from '../components/forms/employee-product-delete-form/employee-product-delete-form';
import { EmployeeRailwayCreateForm } from '../components/forms/employee-railway-create-form/employee-railway-create-form';
import { EmployeeRailwayDeleteForm } from '../components/forms/employee-railway-delete-form copy/employee-railway-delete-form';
import { EmployeeSearchForm } from '../components/forms/employee-search-form/employee-search-form';
import { EmployeeShiftDeleteForm } from '../components/forms/employee-shift-delete-form/employee-shift-delete-form';
import { EmployeeShiftEditForm } from '../components/forms/employee-shift-edit-form/employee-shift-edit-form';
import { LoginForm } from '../components/forms/login-form/login-form';
import { LogoutForm } from '../components/forms/loguot-form/logout-form';
import { ManualInputCreateForm } from '../components/forms/manual-input-create-form/manual-input-create-form';
import { PasswordUpdateForm } from '../components/forms/password-update-form/password-update-form';
import { ReportUpdateForm } from '../components/forms/report-update-form/report-update-form';
import { ShiftCreateForm } from '../components/forms/shift-create-form/shift-create-form';

import styles from './app.module.css';

const App = () => {
  const {
    isOverlayOpen,
    isLoginOpen,
    isLogoutOpen,
    isEmployeeSearchOpen,
    isEmployeeCreateOpen,
    isEmployeeEditOpen,
    isEmployeeDeleteOpen,
    isAccountInfoOpen,
    isPasswordUpdateOpen,
    isShiftCreateOpen,
    isEmployeeAddOpen,
    isEmployeeShiftEditOpen,
    isEmployeeShiftDeleteOpen,
    isReportUpdateOpen,
    isManualInputCreateOpen,
    isEmployeeProductDeleteOpen,
    isEmployeeRailwayCreateOpen,
    isEmployeeRailwayDeleteOpen,
  } = useContext(LayerContext);

  const dispatch = useDispatch();

  const isAuthLoading = useSelector(selectIsAuthLoading);
  const isUpdateAccountLoading = useSelector(selectIsUpdateAccountLoading);
  const isCreateEmployeeLoading = useSelector(selectIsCreateEmployeeLoading);
  const isUpdateEmployeeLoading = useSelector(selectIsUpdateEmployeeLoading);
  const isSearchEmployeeLoading = useSelector(selectIsSearchEmployeeLoading);
  const isDeleteEmployeeLoading = useSelector(selectIsDeleteEmployeeLoading);
  const isCreateShiftLoading = useSelector(selectIsCreateShiftLoading);
  const isGetLastShiftLoading = useSelector(selectIsGetLastShiftLoading);
  const isGetShiftLoading = useSelector(selectIsGetShiftLoading);
  const isUpdateReportLoading = useSelector(selectIsUpdateReportLoading);
  const isShiftReportDownloading = useSelector(selectIsShiftReportDownloading);

  const isGetLastShiftReportsLoading = useSelector(
    selectIsGetLastShiftReportsLoading,
  );

  const isCreateEmployeeShiftLoading = useSelector(
    selectIsCreateEmployeeShiftLoading,
  );

  const isUpdateEmployeeShiftLoading = useSelector(
    selectIsUpdateEmployeeShiftLoading,
  );

  const isDeleteEmployeeShiftLoading = useSelector(
    selectIsDeleteEmployeeShiftLoading,
  );

  const isGetAbsenceSummaryLoading = useSelector(
    selectIsGetAbsenceSummaryLoading,
  );

  const isGetHomeTeamsLoading = useSelector(selectIsGetHomeTeamsLoading);

  const isGetLastShiftWithChartReportLoading = useSelector(
    selectIsGetLastShiftWithChartReportLoading,
  );

  const isCreateEmployeeProductLoading = useSelector(
    selectIsCreateEmployeeProductLoading,
  );

  const isGetEmployeeProductsLoading = useSelector(
    selectIsGetEmployeeProductsLoading,
  );

  const isDeleteEmployeeProductLoading = useSelector(
    selectIsDeleteEmployeeProductLoading,
  );

  const isProductsReportDownloading = useSelector(
    selectIsProductsReportDownloading,
  );

  const isCreateEmployeeRailwayLoading = useSelector(
    selectIsCreateEmployeeRailwayLoading,
  );

  const isGetEmployeeRailwaysLoading = useSelector(
    selectIsGetEmployeeRailwaysLoading,
  );

  const isDeleteEmployeeRailwayLoading = useSelector(
    selectIsDeleteEmployeeRailwayLoading,
  );

  const isGetArchiveShiftsLoading = useSelector(
    selectIsGetArchiveShiftsLoading,
  );

  const isGetEmployeeProductShiftLoading = useSelector(
    selectIsGetEmployeeProductShiftLoading,
  );

  const isLoading =
    isAuthLoading ||
    isUpdateAccountLoading ||
    isCreateEmployeeLoading ||
    isUpdateEmployeeLoading ||
    isSearchEmployeeLoading ||
    isDeleteEmployeeLoading ||
    isCreateShiftLoading ||
    isGetLastShiftLoading ||
    isGetLastShiftReportsLoading ||
    isGetShiftLoading ||
    isCreateEmployeeShiftLoading ||
    isUpdateEmployeeShiftLoading ||
    isDeleteEmployeeShiftLoading ||
    isUpdateReportLoading ||
    isGetAbsenceSummaryLoading ||
    isGetHomeTeamsLoading ||
    isGetLastShiftWithChartReportLoading ||
    isShiftReportDownloading ||
    isCreateEmployeeProductLoading ||
    isGetEmployeeProductsLoading ||
    isDeleteEmployeeProductLoading ||
    isProductsReportDownloading ||
    isCreateEmployeeRailwayLoading ||
    isGetEmployeeRailwaysLoading ||
    isDeleteEmployeeRailwayLoading ||
    isGetArchiveShiftsLoading ||
    isGetEmployeeProductShiftLoading;

  // Применяем задержку ТОЛЬКО к показу блокирующего слоя
  const showBlocker = useLoaderWithDelay(isLoading, 300, 300);

  // Профиль: загрузка при монтировании и обновление при возврате на вкладку —
  // мастер мог сменить сотруднику рабочее место, пока вкладка неактивна
  useEffect(() => {
    dispatch(checkAccessToken());

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        dispatch(checkAccessToken());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return (
    <div className={clsx(styles.container)}>
      <div className={styles.wrapper}>
        <Header />
        <main className={styles.content}>
          <Routes>
            <Route path='/' element={<DefaultPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path='/home' element={<HomePage />} />
              <Route path='/home/:teamNumber' element={<TeamShiftPage />} />
              <Route path='/employee' element={<EmployeePage />} />
              <Route path='/timesheet' element={<TimesheetPage />} />
              <Route path='/timesheet/:shiftId' element={<ShiftPage />} />
              <Route path='/production' element={<ProductionPage />} />
              <Route path='/shipment' element={<ShipmentPage />} />
              <Route path='/residue' element={<ResiduePage />} />
              <Route path='/scan' element={<ScanPage />} />
              <Route path='/manual-input' element={<ManualInputPage />} />
              <Route path='/archive' element={<ArchivePage />} />
              <Route
                path='/archive/:shiftId'
                element={<EmployeeProductShiftPage />}
              />
              <Route path='/packing-report' element={<PackingReportPage />} />
              <Route path='*' element={<NotFoundPage />} />
            </Route>
          </Routes>
        </main>
        <Footer />
      </div>

      {showBlocker && <BlockingLoader />}
      {isOverlayOpen && <Overlay />}

      {isLoginOpen && (
        <Modal>
          <LoginForm />
        </Modal>
      )}

      {isEmployeeSearchOpen && (
        <Modal>
          <EmployeeSearchForm />
        </Modal>
      )}

      {isEmployeeCreateOpen && (
        <Modal>
          <EmployeeCreateForm />
        </Modal>
      )}

      {isEmployeeEditOpen && (
        <Modal>
          <EmployeeEditForm />
        </Modal>
      )}

      {isEmployeeDeleteOpen && (
        <Modal>
          <EmployeeDeleteForm />
        </Modal>
      )}

      {isAccountInfoOpen && (
        <Modal>
          <AccountInfoForm />
        </Modal>
      )}

      {isPasswordUpdateOpen && (
        <Modal>
          <PasswordUpdateForm />
        </Modal>
      )}

      {isShiftCreateOpen && (
        <Modal>
          <ShiftCreateForm />
        </Modal>
      )}

      {isEmployeeAddOpen && (
        <Modal>
          <EmployeeAddForm />
        </Modal>
      )}

      {isEmployeeShiftEditOpen && (
        <Modal>
          <EmployeeShiftEditForm />
        </Modal>
      )}

      {isEmployeeShiftDeleteOpen && (
        <Modal>
          <EmployeeShiftDeleteForm />
        </Modal>
      )}

      {isLogoutOpen && (
        <Modal>
          <LogoutForm />
        </Modal>
      )}

      {isReportUpdateOpen && (
        <Modal>
          <ReportUpdateForm />
        </Modal>
      )}

      {isManualInputCreateOpen && (
        <Modal>
          <ManualInputCreateForm />
        </Modal>
      )}

      {isEmployeeProductDeleteOpen && (
        <Modal>
          <EmployeeProductDeleteForm />
        </Modal>
      )}

      {isEmployeeRailwayCreateOpen && (
        <Modal>
          <EmployeeRailwayCreateForm />
        </Modal>
      )}

      {isEmployeeRailwayDeleteOpen && (
        <Modal>
          <EmployeeRailwayDeleteForm />
        </Modal>
      )}
    </div>
  );
};

export default App;
