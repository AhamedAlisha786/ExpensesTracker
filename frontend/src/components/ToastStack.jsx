import { FiX, FiCheckCircle, FiAlertTriangle, FiInfo, FiAlertOctagon } from "react-icons/fi";
import { useToast } from "@/context/ToastContext.jsx";

const ICONS = {
  success: FiCheckCircle,
  warn: FiAlertTriangle,
  danger: FiAlertOctagon,
  info: FiInfo,
};

export default function ToastStack() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="toast-stack">
      {toasts.map((t) => {
        const Ico = ICONS[t.level];
        return (
          <div key={t.id} className={`toast ${t.level}`}>
            <Ico />
            <div className="t-msg">{t.message}</div>
            <button className="t-close" onClick={() => dismiss(t.id)}>
              <FiX />
            </button>
          </div>
        );
      })}
    </div>
  );
}
