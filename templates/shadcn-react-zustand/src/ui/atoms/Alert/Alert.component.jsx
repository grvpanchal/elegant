"use client";

import { useEffect, useState } from "react";
import { AlertAction, AlertDescription, Alert as ShadcnAlert } from "@/ui/shadcn/alert";
import IconButton from "@/ui/atoms/IconButton/IconButton.component";
import { icons } from "@/utils/icons";

export default function Alert({ variant, show, message, onCloseClick }) {
  const [showAlert, setShowAlert] = useState(show);
  const isError = variant === "error";
  const Icon = icons[isError ? "alert-triangle" : "info"];

  useEffect(() => setShowAlert(show), [show]);

  const handleClose = (e) => {
    setShowAlert(false);
    onCloseClick?.(e);
  };

  return showAlert ? (
    <ShadcnAlert variant={isError ? "destructive" : "default"} className="items-center py-3">
      <Icon aria-hidden="true" />
      <AlertDescription>{message}</AlertDescription>
      <AlertAction>
        <IconButton alt="close" iconName="x" onClick={handleClose} />
      </AlertAction>
    </ShadcnAlert>
  ) : null;
}
