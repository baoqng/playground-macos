// bloom-deps:
import { BoardState } from '../types';
import { getPieceUnicode } from './getPieceUnicode';

export function updateBoardDisplay(container: HTMLElement, board: BoardState): void {
  let squares: NodeListOf<Element>;

  try {
    squares = container.querySelectorAll('div[data-row][data-col]');
  } catch (err) {
    throw new Error(
      `updateBoardDisplay: failed to query square divs from container: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  if (squares.length !== 64) {
    throw new Error(
      `updateBoardDisplay: expected exactly 64 square divs, but found ${squares.length}`
    );
  }

  for (let i = 0; i < squares.length; i++) {
    const square = squares[i] as HTMLElement;
    const rowAttr = square.getAttribute('data-row');
    const colAttr = square.getAttribute('data-col');
    const row = parseInt(rowAttr as string, 10);
    const col = parseInt(colAttr as string, 10);
    const piece = board[row][col];
    square.textContent = piece !== null ? getPieceUnicode(piece) : '';
  }
}