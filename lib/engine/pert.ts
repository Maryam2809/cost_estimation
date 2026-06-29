export interface PertRange {
  low: number;
  mostLikely: number;
  high: number;
  expected: number;
  sd: number;
}

export function pertRange(mostLikely: number, optimisticPct: number, pessimisticPct: number): PertRange {
  const low = mostLikely * (1 + optimisticPct / 100);
  const high = mostLikely * (1 + pessimisticPct / 100);
  const expected = (low + 4 * mostLikely + high) / 6;
  const sd = (high - low) / 6;
  return { low, mostLikely, high, expected, sd };
}
