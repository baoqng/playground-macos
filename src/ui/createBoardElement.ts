// bloom-deps:
import { Board } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export function createBoardElement(board: Board): HTMLDivElement {
  const boardDiv = document.createElement('div');
  boardDiv.className = 'chess-board';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const squareDiv = document.createElement('div');
      squareDiv.className = 'chess-square';

      if ((row + col) % 2 === 0) {
        squareDiv.classList.add('light-square');
      } else {
        squareDiv.classList.add('dark-square');
      }

      squareDiv.dataset.row = String(row);
      squareDiv.dataset.col = String(col);

      const piece = board[row][col];
      if (piece !== null) {
        squareDiv.textContent = getPieceSymbol(piece);
      } else {
        squareDiv.textContent = '';
      }

      boardDiv.appendChild(squareDiv);
    }
  }

  return boardDiv;
}