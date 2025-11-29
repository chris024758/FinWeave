export default function LeadScoreBadge({ score }) {
  const color =
    score >= 8 ? "#16a34a" : score >= 6 ? "#f59e0b" : score >= 4 ? "#f97316" : "#ef4444";
  return (
    <span
      style={{
        background: color,
        color: "white",
        borderRadius: 12,
        padding: "4px 10px",
        fontWeight: 700,
      }}
    >
      {score}
    </span>
  );
}
