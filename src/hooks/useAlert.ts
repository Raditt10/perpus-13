"use client";

import { useContext } from "react";
import { AlertContext, type AlertMessage } from "@/context/AlertContext";
import { AlertType } from "@/components/Alert";

interface UseAlertReturn {
  alerts: AlertMessage[];
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  removeAlert: (id: string) => void;
  clearAll: () => void;
}

export function useAlert(): UseAlertReturn {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useAlert must be used within AlertProvider");
  }

  const { alerts, showAlert, removeAlert, clearAll } = context;

  const show = (message: string, type: AlertType, duration?: number) => {
    showAlert(message, type, duration);
  };

  return {
    alerts,
    success: (message, duration) => show(message, "success", duration),
    error: (message, duration) => show(message, "error", duration),
    info: (message, duration) => show(message, "info", duration),
    warning: (message, duration) => show(message, "warning", duration),
    removeAlert,
    clearAll,
  };
}
