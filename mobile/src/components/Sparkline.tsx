import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type SparklineProps = {
  data: number[];
  width: number;
  height: number;
  color: string;
  strokeWidth?: number;
  showArea?: boolean;
};

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return hex;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function Sparkline({
  data,
  width,
  height,
  color,
  strokeWidth = 2,
  showArea = true,
}: SparklineProps) {
  const points = data.filter((value) => Number.isFinite(value));
  if (points.length < 2 || width <= 0 || height <= 0) {
    return <View style={[styles.placeholder, { width, height }]} />;
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const pad = strokeWidth + 1;
  const usableWidth = Math.max(1, width - pad * 2);
  const usableHeight = Math.max(1, height - pad * 2);

  const coords = points.map((value, index) => {
    const x = pad + (index / (points.length - 1)) * usableWidth;
    const y = pad + (1 - (value - min) / range) * usableHeight;
    return { x, y };
  });

  const linePath = coords
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(' ');
  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaPath = `${linePath} L${last.x.toFixed(2)} ${height} L${first.x.toFixed(2)} ${height} Z`;

  return (
    <Svg width={width} height={height}>
      {showArea ? <Path d={areaPath} fill={hexToRgba(color, 0.14)} /> : null}
      <Path
        d={linePath}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    borderRadius: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
  },
});
