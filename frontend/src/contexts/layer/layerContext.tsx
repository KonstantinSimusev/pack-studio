import { createContext } from 'react';

interface ILayerContextValue {
  isAgreed: boolean;
  isOverlayOpen: boolean;
  isMenuOpen: boolean;
  isLoginOpen: boolean;
  isLogoutOpen: boolean;
  isEmployeeSearchOpen: boolean;
  isEmployeeCreateOpen: boolean;
  isEmployeeEditOpen: boolean;
  isEmployeeDeleteOpen: boolean;
  isAccountInfoOpen: boolean;
  isPasswordUpdateOpen: boolean;
  isShiftCreateOpen: boolean;
  isEmployeeAddOpen: boolean;
  isEmployeeShiftEditOpen: boolean;
  isEmployeeShiftDeleteOpen: boolean;
  isReportUpdateOpen: boolean;
  isManualInputCreateOpen: boolean;
  isEmployeeProductDeleteOpen: boolean;
  isEmployeeRailwayCreateOpen: boolean;
  isEmployeeRailwayDeleteOpen: boolean;

  selectedId: string;
  selectedActionCode: string;

  setIsAgreed: (value: boolean) => void;
  setIsOverlayOpen: (value: boolean) => void;
  setIsMenuOpen: (value: boolean) => void;
  setIsLoginOpen: (value: boolean) => void;
  setIsLogoutOpen: (value: boolean) => void;
  setIsEmployeeSearchOpen: (value: boolean) => void;
  setIsEmployeeCreateOpen: (value: boolean) => void;
  setIsEmployeeEditOpen: (value: boolean) => void;
  setIsEmployeeDeleteOpen: (value: boolean) => void;
  setIsAccountInfoOpen: (value: boolean) => void;
  setIsPasswordUpdateOpen: (value: boolean) => void;
  setIsShiftCreateOpen: (value: boolean) => void;
  setIsEmployeeAddOpen: (value: boolean) => void;
  setIsEmployeeShiftEditOpen: (value: boolean) => void;
  setIsEmployeeShiftDeleteOpen: (value: boolean) => void;
  setIsReportUpdateOpen: (value: boolean) => void;
  setIsManualInputCreateOpen: (value: boolean) => void;
  setIsEmployeeProductDeleteOpen: (value: boolean) => void;
  setIsEmployeeRailwayCreateOpen: (value: boolean) => void;
  setIsEmployeeRailwayDeleteOpen: (value: boolean) => void;

  setSelectedId: (value: string) => void;
  setSelectedActionCode: (value: string) => void;
}

export const LayerContext = createContext<ILayerContextValue>({
  isAgreed: false,
  isOverlayOpen: false,
  isMenuOpen: false,
  isLoginOpen: false,
  isLogoutOpen: false,
  isEmployeeSearchOpen: false,
  isEmployeeCreateOpen: false,
  isEmployeeEditOpen: false,
  isEmployeeDeleteOpen: false,
  isAccountInfoOpen: false,
  isPasswordUpdateOpen: false,
  isShiftCreateOpen: false,
  isEmployeeAddOpen: false,
  isEmployeeShiftEditOpen: false,
  isEmployeeShiftDeleteOpen: false,
  isReportUpdateOpen: false,
  isManualInputCreateOpen: false,
  isEmployeeProductDeleteOpen: false,
  isEmployeeRailwayCreateOpen: false,
  isEmployeeRailwayDeleteOpen: false,

  selectedId: '',
  selectedActionCode: '',

  setIsAgreed: () => {},
  setIsOverlayOpen: () => {},
  setIsMenuOpen: () => {},
  setIsLoginOpen: () => {},
  setIsLogoutOpen: () => {},
  setIsEmployeeSearchOpen: () => {},
  setIsEmployeeCreateOpen: () => {},
  setIsEmployeeEditOpen: () => {},
  setIsEmployeeDeleteOpen: () => {},
  setIsAccountInfoOpen: () => {},
  setIsPasswordUpdateOpen: () => {},
  setIsShiftCreateOpen: () => {},
  setIsEmployeeAddOpen: () => {},
  setIsEmployeeShiftEditOpen: () => {},
  setIsEmployeeShiftDeleteOpen: () => {},
  setIsReportUpdateOpen: () => {},
  setIsEmployeeProductDeleteOpen: () => {},
  setIsManualInputCreateOpen: () => {},
  setIsEmployeeRailwayCreateOpen: () => {},
  setIsEmployeeRailwayDeleteOpen: () => {},

  setSelectedId: () => {},
  setSelectedActionCode: () => {},
});
