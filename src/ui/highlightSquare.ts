// bloom-deps:
import { Position } from '../types';

export function highlightSquare(boardEl: HTMLDivElement, pos: Position | null): void {
  const squares = boardEl.children;

  for (let i = 0; i < squares.length; i++) {
    const square = squares[i] as HTMLElement;
    square.classList.remove('highlight');
  }

  if (pos !== null) {
    const rowStr = pos.row.toString();
    const colStr = pos.col.toString();

    for (let i = 0; i < squares.length; i++) {
      const square = squares[i] as HTMLElement;
      if (square.dataset.row === rowStr && square.dataset.col === colStr) {
        square.classList.add('highlight');
        break;
      }
    }
  }
}