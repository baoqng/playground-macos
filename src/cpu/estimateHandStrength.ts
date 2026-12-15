// bloom-deps:
export function estimateHandStrength(outs: number, remainingStreets: number): number {
  if (outs <= 0) return 0;
  if (remainingStreets <= 0) return 0;
  return Math.min(outs * 2 * remainingStreets, 100);
}