export default function CategoryBadge({ category }) {
  const safe = [
    "Food",
    "Transport",
    "Shopping",
    "Entertainment",
    "Health",
    "Education",
    "Bills",
    "Other",
  ].includes(category)
    ? category
    : "Other";
  return <span className={`badge cat-${safe}`}>{category}</span>;
}
