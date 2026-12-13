export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "∞";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatEhp(value: number): string {
  if (!Number.isFinite(value)) return "∞";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 10_000) return `${(value / 1_000).toFixed(1)}K`;
  return formatNumber(Math.round(value));
}

export function formatIsk(value: number): string {
  if (!Number.isFinite(value)) return "∞";
  if (value >= 1_000_000_000_000) return `${(value / 1_000_000_000_000).toFixed(2)}T ISK`;
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B ISK`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M ISK`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K ISK`;
  return `${formatNumber(Math.round(value))} ISK`;
}

export function formatPercent(fraction: number, decimals = 1): string {
  return `${(fraction * 100).toFixed(decimals)}%`;
}

export function pilotHeatClass(pilots: number): string {
  if (!Number.isFinite(pilots)) return "bg-rose-950/70 text-rose-300 border-rose-800/50";
  if (pilots <= 2) return "bg-emerald-950/60 text-emerald-300 border-emerald-800/50";
  if (pilots <= 6) return "bg-cyan-950/60 text-cyan-200 border-cyan-800/50";
  if (pilots <= 15) return "bg-amber-950/60 text-amber-200 border-amber-800/50";
  if (pilots <= 30) return "bg-orange-950/60 text-orange-200 border-orange-800/50";
  return "bg-rose-950/60 text-rose-200 border-rose-800/50";
}
