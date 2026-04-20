"use client";

import { useAlert } from "@/hooks/useAlert";
import Alert from "./Alert";

export default function AlertContainer() {
  const { alerts, removeAlert } = useAlert();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {alerts.map((alert) => (
        <Alert
          key={alert.id}
          id={alert.id}
          message={alert.message}
          type={alert.type}
          duration={alert.duration}
          onClose={removeAlert}
        />
      ))}
    </div>
  );
}
