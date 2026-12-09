// bloom-deps:
import { Position, Move } from '../types';

export function highlightSquares(
  squares: HTMLElement[][],
  selectedPos: Position | null,
  legalMoves: Move[]
): void {
  for (const row of squares) {
    for (const square of row) {
      square.classList.remove('selected');
      square.classList.remove('highlight');
    }
  }

  if (selectedPos !== null) {
    squares[selectedPos.row][selectedPos.col].classList.add('selected');
  }

  for (const move of legalMoves) {
    squares[move.to.row][move.to.col].classList.add('highlight');
  }
}