interface SparklineProps {
  data: number[];
  min: number;
  max: number;
  highlightRange?: [number, number];
  useLogScale?: boolean;
}

export function Sparkline({ data, min, max, highlightRange, useLogScale = false }: SparklineProps) {
  const toLog = (value: number) => useLogScale ? Math.log10(Math.max(value, 1)) : value;
  const fromLog = (logValue: number) => useLogScale ? Math.pow(10, logValue) : logValue;

  const logMin = toLog(min);
  const logMax = toLog(max);

  if (data.length === 0 || logMax <= logMin) {
    return <div className="h-10" />;
  }

  const BUCKETS = 30;
  const bucketSize = (logMax - logMin) / BUCKETS;
  const histogram = new Array(BUCKETS).fill(0);

  data.forEach(value => {
    const logValue = toLog(value);
    const idx = Math.min(Math.floor((logValue - logMin) / bucketSize), BUCKETS - 1);
    if (idx >= 0) histogram[idx]++;
  });

  const maxCount = Math.max(...histogram, 1);
  const W = 100;
  const H = 40;
  const barW = W / BUCKETS;

  return (
    <svg
      width="100%"
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
    >
      {histogram.map((count, i) => {
        const barH = (count / maxCount) * H;
        const x = i * barW;
        const y = H - barH;

        const bucketStart = fromLog(logMin + i * bucketSize);
        const bucketEnd = fromLog(logMin + (i + 1) * bucketSize);

        const inRange = highlightRange
          ? bucketEnd >= highlightRange[0] && bucketStart <= highlightRange[1]
          : true;

        return (
          <rect
            key={i}
            x={x + 0.5}
            y={y}
            width={Math.max(barW - 1, 0.5)}
            height={barH}
            fill={inRange ? "#3b82f6" : "#cbd5e1"}
            opacity={inRange ? 0.8 : 0.35}
          />
        );
      })}
    </svg>
  );
}
