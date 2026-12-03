import { combineSlices, configureStore } from '@reduxjs/toolkit';

import {
  useDispatch as dispatchHook,
  useSelector as selectorHook,
} from 'react-redux';

import { accountsSlice } from './slices/account/slice';
import { authSlice } from './slices/auth/slice';
import { dashboardSlice } from './slices/dashboard/slice';
import { employeeProductSlice } from './slices/employee-product/slice';
import { employeeRailwaySlice } from './slices/employee-railway/slice';
import { employeeShiftSlice } from './slices/employee-shift/slice';
import { employeeSlice } from './slices/employee/slice';
import { excelSlice } from './slices/excel/slice';
import { reportSlice } from './slices/report/slice';
import { shiftSlice } from './slices/shift/slice';

export const rootReducer = combineSlices(
  accountsSlice,
  authSlice,
  dashboardSlice,
  employeeProductSlice,
  employeeRailwaySlice,
  employeeShiftSlice,
  employeeSlice,
  excelSlice,
  reportSlice,
  shiftSlice,
);

export const store = configureStore({
  reducer: rootReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

export const useDispatch = dispatchHook.withTypes<AppDispatch>();
export const useSelector = selectorHook.withTypes<RootState>();
