// components/AlertProvider.tsx
import React, { createContext, useState } from "react";
import { Snackbar, Alert, AlertTitle } from "@mui/material";

type AlertSeverity = "error" | "warning" | "info" | "success";

interface AlertContextType {
  showAlert: (severity: AlertSeverity, title: string, message: string) => void;
}

interface AlertState {
  open: boolean;
  severity: AlertSeverity;
  title: string;
  message: string;
}

export const AlertContext = createContext<AlertContextType>({
  showAlert: () => {},
});

export const AlertProvider = ({ children }: { children: React.ReactNode }) => {
  const [alert, setAlert] = useState<AlertState>({
    open: false,
    severity: "info",
    title: "",
    message: "",
  });

  const showAlert = (severity: AlertSeverity, title: string, message: string) => {
    setAlert({
      open: true,
      severity,
      title,
      message,
    });
  };

  const handleClose = () => {
    setAlert(prev => ({ ...prev, open: false }));
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <Snackbar
        open={alert.open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert 
          onClose={handleClose} 
          severity={alert.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          <AlertTitle>{alert.title}</AlertTitle>
          {alert.message}
        </Alert>
      </Snackbar>
    </AlertContext.Provider>
  );
};

export const useAlert = () => React.useContext(AlertContext);