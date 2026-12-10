// bloom-deps:
import { Move } from '../types';

export function highlightSquares(
  boardElement: HTMLDivElement,
  selectedPos: { row: number; col: number } | null,
  legalMoves: Move[]
): void {
  try {
    const allSquares = boardElement.querySelectorAll<HTMLDivElement>('div[data-row][data-col]');

    allSquares.forEach((square) => {
      try {
        square.classList.remove('highlight');
        square.classList.remove('legal-move-dot');
      } catch (err) {
        console.error('Error removing classes from square:', err);
      }
    });

    if (selectedPos !== null) {
      try {
        const selectedSquare = boardElement.querySelector<HTMLDivElement>(
          `div[data-row="${selectedPos.row}"][data-col="${selectedPos.col}"]`
        );
        if (selectedSquare !== null) {
          selectedSquare.classList.add('highlight');
        }
      } catch (err) {
        console.error('Error highlighting selected square:', err);
      }
    }

    for (const move of legalMoves) {
      try {
        if (move.to == null) {
          continue;
        }
        const toRow = move.to.row;
        const toCol = move.to.col;
        if (toRow == null || toCol == null) {
          continue;
        }
        const targetSquare = boardElement.querySelector<HTMLDivElement>(
          `div[data-row="${toRow}"][data-col="${toCol}"]`
        );
        if (targetSquare !== null) {
          targetSquare.classList.add('legal-move-dot');
        }
      } catch (err) {
        console.error('Error adding legal-move-dot to square:', err);
      }
    }
  } catch (err) {
    console.error('Error in highlightSquares:', err);
  }
}