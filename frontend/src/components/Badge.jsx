export default function Badge({ value }) {
  if (!value) return null;
  const cls = `badge badge-${value.toLowerCase()}`;
  return <span className={cls}>{value}</span>;
}