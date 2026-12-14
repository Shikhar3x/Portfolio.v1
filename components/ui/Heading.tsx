export default function Heading({
  lines,
  hero = false,
}: {
  lines: string[];
  hero?: boolean;
}) {
  const Tag = hero ? "h1" : "h2";
  return (
    <Tag aria-label={lines.join(" ")}>
      {lines.map((line, index) => (
        <span key={line} className="mask-line">
          <span>{line}</span>
          {index < lines.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
