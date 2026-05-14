export default function BudgetProgressBar({ value, max, label }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const cls = pct >= 100 ? "danger" : pct >= 80 ? "warn" : "";
  return (
    <div>
      {label && (
        <div className="progress-row">
          <span className="lbl">{label}</span>
          <span className="val">
            {value.toLocaleString()} / {max.toLocaleString()}
          </span>
        </div>
      )}
      <div className="progress">
        <div className={`progress-fill ${cls}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
