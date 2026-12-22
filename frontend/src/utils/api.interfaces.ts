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

export interface ILoginData {
  login: string;
  password: string;
}

export interface IAccountInfo {
  lastName: string;
  firstName: string;
  patronymic: string;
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

export interface IUpdateEmployee {
  id: string;
  hasAccess: boolean;

  currentWorkshopCode: string;
  currentTeamNumber: number;
  currentProfessionCode: string;
  currentScheduleCode: string;

  homeWorkshopCode: string;
  homeTeamNumber: number;
  homeProfessionCode: string;
  homeScheduleCode: string;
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

export interface ICreateShift {
  date: string; // формат YYYY-MM-DD
  shiftCode: number;
}

export interface ISearchShift {
  date: string; // формат YYYY-MM-DD
  shiftCode: number;
  teamNumber: number;
}

// TimesheetPage
export interface ILastShift {
  id: string;
  date: string; // формат YYYY-MM-DD
  shiftCode: number;
  scheduleCode: string;
  scheduleName: string;
  isReady: boolean;
}

export interface IShift {
  id: string;
  date: string; // формат YYYY-MM-DD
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

export interface ICreateEmployeeShift {
  shiftId: string;
  personalNumber: number;
}

export interface IUpdateEmployeeShift {
  id: string;
  shiftProfessionCode: string;
  attendanceCode: string;
  workplaceName: string | null;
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

export interface IUpdateReport {
  id: string;
  count: number;
}

export interface IHomeTeam {
  workshopName: string;
  teamNumber: number;
  managerLastName: string;
  managerFirstName: string;
  managerPatronymic: string;
  teamEmployeesTotal: number;
  shiftStatus: string;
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

export interface IEmployeeProduct {
  id: string;
  actionCode: string;
  heatNumber: number;
  partyNumber: number;
  productNumber: number;
  workplaceName: string;
}

export interface ICreateEmployeeProduct {
  actionCode: string;
  heatNumber: number;
  partyNumber: number;
  productNumber: number;
}

export interface IEmployeeRailway {
  id: string;
  workplaceName: string;
  railwayNumber: number;
}

export interface ICreateEmployeeRailway {
  workplaceName: string;
  railwayNumber: number;
}

export interface IEmployeeProductShiftDetail {
  shiftDate: Date; // YYYY-MM-DD
  shiftCode: number;
  teamNumber: number;
  products: IEmployeeProduct[];
  railways: IEmployeeRailway[];
}
