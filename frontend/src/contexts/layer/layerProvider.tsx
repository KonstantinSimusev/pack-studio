import { useMemo, useState } from 'react';

import { LayerContext } from './layerContext';

interface TLayerProviderProps {
  children: React.ReactNode;
}

export const LayerProvider = ({ children }: TLayerProviderProps) => {
  const [isAgreed, setIsAgreed] = useState(false);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isEmployeeSearchOpen, setIsEmployeeSearchOpen] = useState(false);
  const [isEmployeeCreateOpen, setIsEmployeeCreateOpen] = useState(false);
  const [isEmployeeEditOpen, setIsEmployeeEditOpen] = useState(false);
  const [isEmployeeDeleteOpen, setIsEmployeeDeleteOpen] = useState(false);
  const [isAccountInfoOpen, setIsAccountInfoOpen] = useState(false);
  const [isPasswordUpdateOpen, setIsPasswordUpdateOpen] = useState(false);
  const [isShiftCreateOpen, setIsShiftCreateOpen] = useState(false);
  const [isEmployeeAddOpen, setIsEmployeeAddOpen] = useState(false);
  const [isEmployeeShiftEditOpen, setIsEmployeeShiftEditOpen] = useState(false);

  const [isEmployeeShiftDeleteOpen, setIsEmployeeShiftDeleteOpen] =
    useState(false);

  const [isReportUpdateOpen, setIsReportUpdateOpen] = useState(false);
  const [isManualInputCreateOpen, setIsManualInputCreateOpen] = useState(false);
  const [isEmployeeProductDeleteOpen, setIsEmployeeProductDeleteOpen] = useState(false);
  const [isEmployeeRailwayCreateOpen, setIsEmployeeRailwayCreateOpen] = useState(false);
  const [isEmployeeRailwayDeleteOpen, setIsEmployeeRailwayDeleteOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [selectedActionCode, setSelectedActionCode] = useState('');

  // Мемоизируем значение контекста
  const value = useMemo(
    () => ({
      isAgreed,
      isOverlayOpen,
      isMenuOpen,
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

      selectedId,
      selectedActionCode,

      setIsAgreed,
      setIsOverlayOpen,
      setIsMenuOpen,
      setIsLoginOpen,
      setIsLogoutOpen,
      setIsEmployeeSearchOpen,
      setIsEmployeeCreateOpen,
      setIsEmployeeEditOpen,
      setIsEmployeeDeleteOpen,
      setIsAccountInfoOpen,
      setIsPasswordUpdateOpen,
      setIsShiftCreateOpen,
      setIsEmployeeAddOpen,
      setIsEmployeeShiftEditOpen,
      setIsEmployeeShiftDeleteOpen,
      setIsReportUpdateOpen,
      setIsManualInputCreateOpen,
      setIsEmployeeProductDeleteOpen,
      setIsEmployeeRailwayCreateOpen,
      setIsEmployeeRailwayDeleteOpen,

      setSelectedId,
      setSelectedActionCode,
    }),
    [
      isAgreed,
      isOverlayOpen,
      isMenuOpen,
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

      selectedId,
      selectedActionCode,
    ],
  );

  return (
    <LayerContext.Provider value={value}>{children}</LayerContext.Provider>
  );
};
