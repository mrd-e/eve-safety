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

/**
 * Heat buckets sized for realistic high-sec fleets: solo/small (≤5), small gang (≤12),
 * typical freighter gank (≤25), large op (≤50), and impractical (>50).
 */
export function pilotHeatClass(pilots: number): string {
  if (!Number.isFinite(pilots)) return "bg-slate-900/80 text-slate-500 border-slate-700/60";
  if (pilots <= 5) return "bg-emerald-950/70 text-emerald-200 border-emerald-700/60";
  if (pilots <= 12) return "bg-cyan-950/70 text-cyan-200 border-cyan-700/60";
  if (pilots <= 25) return "bg-amber-950/60 text-amber-200 border-amber-700/50";
  if (pilots <= 50) return "bg-orange-950/60 text-orange-200 border-orange-800/50";
  return "bg-rose-950/60 text-rose-200 border-rose-800/50";
}
