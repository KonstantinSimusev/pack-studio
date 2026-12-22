import { EShiftStatus } from '../enums/enums';

export interface IList<T> {
  total: number;
  items: T[];
}

export interface ISuccess {
  message: string;
}

export interface IAddSuccess {
  message: string;
  employeeShiftId: string;
}

export interface ITokenOptions<T> {
  payload: T;
  secretKey: string; // ключ в конфиге для секрета
  expiresInKey: string; // ключ в конфиге для времени жизни
}

export interface IJwtPayload {
  sub: string;
  iat?: number;
  exp?: number;
}

export interface IProfession {
  professionCode: string;
  name: string;
}

export interface ISchedule {
  scheduleCode: string;
  name: string;
}

export interface ITeam {
  teamNumber: number;
}

export interface IWorkshop {
  workshopCode: string;
  name: string;
}

export interface IAttendanceType {
  attendanceCode: string;
  description: string;
}

export interface IReportType {
  typeCode: string;
  name: string;
  unit: string;
}

export interface IReportArea {
  areaCode: string;
  shortName: string;
  name: string;
  workshopCode: string;
  reportTypeCode: string; // production, shipment, pack, fix, residue
}

export interface IWorkplaceData {
  name: string;
  workshopCode: string;
  professionCode: string;
}

export interface IActionType {
  actionCode: string;
  name: string;
}

export interface ICreateEmployee {
  lastName: string;
  firstName: string;
  patronymic: string;
  personalNumber: number;
  workshopCode: string;
  teamNumber: number;
  professionCode: string;
  scheduleCode: string;
}

export interface IAccountInfo {
  lastName: string;
  firstName: string;
  patronymic: string;
  personalNumber: number;
  professionCode: string;
  teamNumber: number;
  login: string;
  password: string;
}

export interface IProfile {
  employeeId: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  personalNumber: number;
  workshopCode: string;
  workshopName: string;
  teamNumber: number;
  professionCode: string;
  professionName: string;
  scheduleCode: string;
  scheduleName: string;
  hasAccess: boolean;
  workplaceName: string | null;
}

export interface IEmployeeInfo {
  id: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  personalNumber: number;

  hasAccess: boolean;

  currentWorkshopCode: string;
  currentWorkshopName: string;
  currentTeamNumber: number;
  currentProfessionCode: string;
  currentProfessionName: string;
  currentScheduleCode: string;
  currentScheduleName: string;

  homeWorkshopCode: string;
  homeWorkshopName: string;
  homeTeamNumber: number;
  homeProfessionCode: string;
  homeProfessionName: string;
  homeScheduleCode: string;
  homeScheduleName: string;
}

export interface IShiftInfo {
  dayOfWeek: number;
  date: Date;
  shiftCode: number | null;
  teamNumber: number;
}

// TimesheetPage
export interface ILastShift {
  id: string;
  date: Date; // формат YYYY-MM-DD
  shiftCode: number;
  scheduleCode: string;
  scheduleName: string;
  isReady: boolean; // вычисляемое поле
}

// ShiftPage
export interface IShift {
  id: string;
  date: Date; // формат YYYY-MM-DD
  shiftCode: number;
  workshopCode: string;
  teamNumber: number;
  employeeShifts: IEmployeeShift[];
}

export interface IEmployeeShift {
  id: string;
  isReady: boolean;
  shiftProfessionCode: string;
  shiftProfessionName: string;
  attendanceCode: string;
  workplaceName: string | null;
  employee: IEmployee;
}

export interface IEmployee {
  id: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  personalNumber: number;
  homeWorkshopCode: string;
  homeTeamNumber: number;
}

// ReportPage
export interface IShiftReport {
  id: string;
  date: Date; // формат YYYY-MM-DD
  shiftCode: number;
  workshopCode: string;
  teamNumber: number;
  reports: IReport[];
}

export interface IReport {
  id: string;
  type: string;
  areaCode: string;
  areaName: string;
  count: number;
}

export interface IHomeTeam {
  workshopName: string;
  teamNumber: number;
  managerLastName: string;
  managerFirstName: string;
  managerPatronymic: string;
  teamEmployeesTotal: number;
  shiftStatus: EShiftStatus;
}

export interface IAbsence {
  name: string;
  count: number;
}

export interface IReportChart {
  id: string;
  title: string;
  count: number;
}

// места (упаковка, ЛУР, раскрепление): name + count
export interface IReportLocation {
  name: string;
  count: number;
}

// профессии отсутствующих: name + reason + count
export interface IReportProfession {
  name: string;
  reason: string;
  count: number;
}

export interface IReportList {
  shiftId: string;
  workshopName: string;
  shiftDate: Date;
  shiftCode: number;
  teamNumber: number;
  production: IReportChart[];
  shipment: IReportChart[];
  pack: IReportChart[];
  fixRailway: IReportChart[];
  repack: IReportChart[];
  bagCase: IReportChart[];
  fixPallet: IReportChart[];
  residue: IReportChart[];
  packLocations: IReportLocation[];
  lurLocations: IReportLocation[];
  fixLocations: IReportLocation[];
  detailLocations: IReportLocation[];
  professions: IReportProfession[];
  isReady: boolean;
}

export interface IReportSectionRow {
  name: string;
  value: number | null; // null = прочерк
}

export interface IReportSection {
  title: string;
  unit: string;
  rows: IReportSectionRow[];
  total: number; // готовая сумма, считает сервис
}

export interface IReportData {
  workshopName: string;
  shiftDate: Date;
  shiftCode: number;
  teamNumber: number;
  sections: IReportSection[];
}

export interface IEmployeeProduct {
  id: string;
  actionCode: string;
  heatNumber: number;
  partyNumber: number;
  productNumber: number;
  workplaceName: string;
}

// Готовая раскладка продуктов по листам отчёта
export interface IProductsReportSheets {
  lur: IEmployeeProductReport[];
  packing: IEmployeeProductReport[];
  repack: IEmployeeProductReport[];
  pallet: IEmployeeProductReport[];
  bagCase: IEmployeeProductReport[];
}

export interface IEmployeeProductReport {
  personalNumber: number;
  heatNumber: number;
  partyNumber: number;
  productNumber: number;
  actionCode: string;
  actionName: string;
  workplaceName: string;
}

export interface IEmployeeRailwayReport {
  personalNumber: number;
  railwayNumber: number;
  workplaceName: string;
}

export interface IEmployeeRailway {
  id: string;
  railwayNumber: number;
  workplaceName: string;
}

export interface IEmployeeProductShift {
  shiftId: string;
  date: Date; // формат YYYY-MM-DD
  shiftCode: number;
}

export interface IMonthShifts {
  monthName: string;
  shifts: IEmployeeProductShift[];
}

export interface IArchiveShifts {
  previousMonth: IMonthShifts;
  currentMonth: IMonthShifts;
}

export interface IEmployeeProductShiftDetail {
  shiftDate: Date; // YYYY-MM-DD
  shiftCode: number;
  teamNumber: number;
  products: IEmployeeProduct[];
  railways: IEmployeeRailway[];
}
