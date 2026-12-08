// bloom-deps:
import { BoardState } from '../types';
import { getPieceUnicode } from './getPieceUnicode';

export function createBoardElement(container: HTMLElement, board: BoardState): void {
  const boardDiv = document.createElement('div');
  boardDiv.className = 'chess-board';

  for (let visualRow = 0; visualRow < 8; visualRow++) {
    const boardRow = 7 - visualRow;
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      square.className = 'square';

      const colorClass = (visualRow + col) % 2 === 0 ? 'light' : 'dark';
      square.classList.add(colorClass);

      square.dataset.row = String(boardRow);
      square.dataset.col = String(col);

      const piece = board[boardRow][col];
      if (piece !== null && piece !== undefined) {
        square.textContent = getPieceUnicode(piece);
      } else {
        square.textContent = '';
      }

      boardDiv.appendChild(square);
    }
  }

  container.appendChild(boardDiv);
}