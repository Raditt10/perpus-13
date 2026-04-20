"use client";

import { useEffect, useState } from "react";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";

export type AlertType = "success" | "error" | "info" | "warning";

interface AlertProps {
  id: string;
  message: string;
  type: AlertType;
  duration?: number;
  onClose: (id: string) => void;
}

const alertStyles = {
  success: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-800",
    icon: "text-green-500",
    button: "hover:bg-green-100 text-green-500",
  },
  error: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-800",
    icon: "text-red-500",
    button: "hover:bg-red-100 text-red-500",
  },
  info: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-800",
    icon: "text-blue-500",
    button: "hover:bg-blue-100 text-blue-500",
  },
  warning: {
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    text: "text-yellow-800",
    icon: "text-yellow-500",
    button: "hover:bg-yellow-100 text-yellow-500",
  },
};

const icons = {
  success: CheckCircleIcon,
  error: ExclamationCircleIcon,
  info: InformationCircleIcon,
  warning: ExclamationCircleIcon,
};

export default function Alert({
  id,
  message,
  type,
  duration = 5000,
  onClose,
}: AlertProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onClose(id), 300);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const style = alertStyles[type];
  const Icon = icons[type];

  return (
    <div
      className={`transform transition-all duration-300 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      }`}
    >
      <div
        className={`flex items-center gap-3 rounded-lg border ${style.bg} ${style.border} px-4 py-3 shadow-md`}
      >
        <Icon className={`h-5 w-5 flex-shrink-0 ${style.icon}`} />
        <p className={`flex-1 text-sm font-medium ${style.text}`}>{message}</p>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(() => onClose(id), 300);
          }}
          className={`flex-shrink-0 rounded-md p-1.5 transition-colors ${style.button}`}
          aria-label="Close alert"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
