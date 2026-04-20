"use client";

import React, { createContext, useCallback, useState } from "react";
import { AlertType } from "@/components/Alert";

export interface AlertMessage {
  id: string;
  message: string;
  type: AlertType;
  duration?: number;
}

interface AlertContextType {
  alerts: AlertMessage[];
  showAlert: (
    message: string,
    type: AlertType,
    duration?: number
  ) => void;
  removeAlert: (id: string) => void;
  clearAll: () => void;
}

export const AlertContext = createContext<AlertContextType | undefined>(
  undefined
);

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<AlertMessage[]>([]);

  const showAlert = useCallback(
    (message: string, type: AlertType, duration?: number) => {
      const id = `${type}-${Date.now()}-${Math.random()}`;
      setAlerts((prev) => [...prev, { id, message, type, duration }]);
    },
    []
  );

  const removeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setAlerts([]);
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, showAlert, removeAlert, clearAll }}>
      {children}
    </AlertContext.Provider>
  );
}
