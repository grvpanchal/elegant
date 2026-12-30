import { useEffect, useState } from "react";
import MuiAlert from "@mui/material/Alert";

export default function Alert({ variant, show, message, onCloseClick }) {
  const [showAlert, setShowAlert] = useState(show);

  useEffect(() => setShowAlert(show), [show]);

  const handleClose = (e) => {
    setShowAlert(false);
    onCloseClick?.(e);
  };

  return showAlert ? (
    <MuiAlert severity={variant === "error" ? "error" : "info"} closeText="close" onClose={handleClose}>
      {message}
    </MuiAlert>
  ) : null;
}
