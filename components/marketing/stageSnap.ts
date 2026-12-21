// The two offsets are relative to the viewport after a scroll. They are the
// same for a chapter that fits and span the readable area of a tall one.
type Stage = { top: number; bottom: number };

export function stageSnap(stages: Stage[], distance: number): number {
  for (let i = 1; i < stages.length; i++) {
    const before = stages[i - 1],
      after = stages[i];
    const back = before.bottom,
      ahead = after.top;
    // Include a pixel of tolerance for fractional scroll positions.
    if (back >= -1 || ahead <= 1) continue;

    // A deliberate wheel step advances without having to cross half a
    // screen. For a fling that has already passed a stage, use the nearer
    // boundary so landing a few pixels beyond the target won't skip it.
    if (distance >= 32 && before.top + distance <= 1) return ahead;
    if (distance <= -32 && after.bottom + distance >= -1) return back;
    return ahead < -back ? ahead : back;
  }
  return 0;
}
