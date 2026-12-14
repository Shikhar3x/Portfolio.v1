export default function Mark({ size }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      stroke="currentColor"
      strokeWidth="5.5"
    >
      {[0, 30, 60, 90, 120, 150].map((angle) => (
        <path key={angle} transform={`rotate(${angle} 20 20)`} d="M20 0v40" />
      ))}
    </svg>
  );
}
