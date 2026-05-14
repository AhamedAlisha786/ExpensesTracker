import { FiAlertTriangle, FiX } from "react-icons/fi";
import { useState } from "react";

export default function AlertBanner({ level = "warn", message }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className={`alert-banner ${level === "danger" ? "alert-danger" : "alert-warn"}`}>
      <FiAlertTriangle className="ico" />
      <div className="msg">{message}</div>
      <button className="close" onClick={() => setOpen(false)} aria-label="Dismiss">
        <FiX />
      </button>
    </div>
  );
}
