// bloom-deps:

export function clamp(value: number, min: number, max: number): number {
  if (
    typeof value !== "number" || !isFinite(value) ||
    typeof min !== "number" || !isFinite(min) ||
    typeof max !== "number" || !isFinite(max)
  ) {
    throw new TypeError(
      "All arguments must be finite numbers"
    );
  }

  if (value < min) return min;
  if (value > max) return max;
  return value;
}