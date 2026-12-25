import { cn } from "@/lib/utils";

type SparklineProps = {
  values: number[] | undefined;
  width?: number;
  height?: number;
  label?: string;
  className?: string;
};

export function Sparkline({
  values,
  width = 160,
  height = 48,
  label,
  className,
}: SparklineProps) {
  if (!values || values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);
  const points = values
    .map((value, index) => {
      const x = index * stepX;
      const y = height - ((value - min) / range) * height;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
  const rising = values[values.length - 1] >= values[0];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      preserveAspectRatio="none"
      className={cn("overflow-visible", className)}
    >
      {label ? <title>{label}</title> : null}
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={rising ? "text-positive" : "text-negative"}
      />
    </svg>
  );
}
