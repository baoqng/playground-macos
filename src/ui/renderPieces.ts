// bloom-deps:
import { Board } from '../types';
import { getPieceUnicode } from './getPieceUnicode';

export function renderPieces(boardElement: HTMLDivElement, board: Board): void {
  try {
    const squares = boardElement.children;
    for (let i = 0; i < squares.length; i++) {
      const square = squares[i] as HTMLDivElement;
      try {
        const rowStr = square.dataset.row;
        const colStr = square.dataset.col;

        if (rowStr === undefined || colStr === undefined) {
          continue;
        }

        const row = parseInt(rowStr, 10);
        const col = parseInt(colStr, 10);

        if (isNaN(row) || isNaN(col)) {
          continue;
        }

        if (!board[row] || board[row][col] === undefined) {
          continue;
        }

        const piece = board[row][col];

        if (piece !== null) {
          try {
            const unicode = getPieceUnicode(piece);
            square.textContent = unicode;
            square.classList.add('piece');
          } catch (unicodeError) {
            console.error('Error getting piece unicode:', unicodeError);
            square.textContent = '';
            square.classList.remove('piece');
          }
        } else {
          square.textContent = '';
          square.classList.remove('piece');
        }
      } catch (squareError) {
        console.error('Error processing square:', squareError);
      }
    }
  } catch (error) {
    console.error('Error in renderPieces:', error);
    throw new Error(`renderPieces failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}