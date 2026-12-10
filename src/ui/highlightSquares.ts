// bloom-deps:
import { GameState } from '../types';

export function highlightSquares(boardElement: HTMLDivElement, state: GameState): void {
  const squares = boardElement.querySelectorAll<HTMLElement>('.chess-square');

  squares.forEach((square) => {
    square.classList.remove('highlight');
    square.classList.remove('selected');
  });

  if (state.selectedPosition !== null) {
    const selectedRow = String(state.selectedPosition.row);
    const selectedCol = String(state.selectedPosition.col);

    squares.forEach((square) => {
      if (square.dataset.row === selectedRow && square.dataset.col === selectedCol) {
        square.classList.add('selected');
      }
    });

    for (const move of state.legalMovesForSelected) {
      const targetRow = String(move.to.row);
      const targetCol = String(move.to.col);

      squares.forEach((square) => {
        if (square.dataset.row === targetRow && square.dataset.col === targetCol) {
          square.classList.add('highlight');
        }
      });
    }
  }
}