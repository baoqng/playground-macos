// bloom-deps:
import { Position, Move } from '../types';

export function highlightSquares(boardEl: HTMLElement, selectedPos: Position | null, legalMoves: Move[]): void {
  const squares = boardEl.querySelectorAll<HTMLElement>('[data-row][data-col]');

  squares.forEach((square) => {
    square.classList.remove('selected');
    square.classList.remove('legal-move');
  });

  if (selectedPos !== null) {
    const selectedSquare = boardEl.querySelector<HTMLElement>(
      `[data-row="${selectedPos.row}"][data-col="${selectedPos.col}"]`
    );
    if (selectedSquare) {
      selectedSquare.classList.add('selected');
    }
  }

  for (const move of legalMoves) {
    const targetSquare = boardEl.querySelector<HTMLElement>(
      `[data-row="${move.to.row}"][data-col="${move.to.col}"]`
    );
    if (targetSquare) {
      targetSquare.classList.add('legal-move');
    }
  }
}