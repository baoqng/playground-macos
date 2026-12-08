// bloom-deps:
import { Position } from '../types';

export function highlightSquare(
  container: HTMLElement,
  pos: Position,
  shouldHighlight: boolean
): void {
  const square = container.querySelector<HTMLElement>(
    `[data-row="${pos.row}"][data-col="${pos.col}"]`
  );

  if (!square) {
    throw new Error(
      `No square found with data-row="${pos.row}" and data-col="${pos.col}" in container`
    );
  }

  if (shouldHighlight) {
    square.classList.add('highlight');
  } else {
    square.classList.remove('highlight');
  }
}