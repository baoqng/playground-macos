// bloom-deps:
import { Piece } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function updateBoardElement(boardEl: HTMLElement, board: (Piece | null)[][]): void {
  const squareDivs = boardEl.children;

  for (let i = 0; i < squareDivs.length; i++) {
    const div = squareDivs[i] as HTMLElement;
    const row = parseInt(div.dataset.row as string, 10);
    const col = parseInt(div.dataset.col as string, 10);

    div.innerHTML = '';

    const piece = board[row][col];
    if (piece !== null) {
      const span = document.createElement('span');
      span.className = 'piece';
      span.textContent = pieceToUnicode(piece);
      div.appendChild(span);
    }
  }
}