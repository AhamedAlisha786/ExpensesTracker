export default function ChartCard({ title, action, children }) {
  return (
    <div className="glass card">
      <div className="card-h">
        <div className="card-title">{title}</div>
        {action}
      </div>
      {children}
    </div>
  );
}
