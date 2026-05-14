import { FiInbox } from "react-icons/fi";

export default function EmptyState({ title, hint, action }) {
  return (
    <div className="empty">
      <div className="em-ico">
        <FiInbox />
      </div>
      <h4>{title}</h4>
      {hint && <p>{hint}</p>}
      {action && <div className="mt-16">{action}</div>}
    </div>
  );
}
