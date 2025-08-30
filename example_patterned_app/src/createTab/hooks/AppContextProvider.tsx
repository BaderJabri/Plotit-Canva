import React, { useContext } from "react";
import { AppStateContext, useAppState } from "./State";

export const AppStateProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const state = useAppState();

  return (
    <AppStateContext.Provider value={state}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppStateContext = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error(
      "useAppStateContext must be used within a AppStateProvider"
    );
  }
  return context;
};
