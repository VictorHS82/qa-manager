export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status.toLowerCase().replace("_", "-")}`}>{status}</span>;
}
