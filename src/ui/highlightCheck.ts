// bloom-deps:
import { Position } from '../types';

export function highlightCheck(squareEls: HTMLElement[][], kingPos: Position | null): void {
  if (!Array.isArray(squareEls)) {
    throw new TypeError('squareEls must be a 2D array of HTMLElement');
  }

  for (let r = 0; r < squareEls.length; r++) {
    if (!Array.isArray(squareEls[r])) {
      throw new TypeError('squareEls must be a 2D array of HTMLElement');
    }
    for (let c = 0; c < squareEls[r].length; c++) {
      const el = squareEls[r][c];
      if (!(el instanceof HTMLElement)) {
        throw new TypeError('squareEls must be a 2D array of HTMLElement');
      }
      el.classList.remove('check-highlight');
    }
  }

  if (kingPos !== null) {
    const { row, col } = kingPos;
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      throw new RangeError('kingPos.row and kingPos.col must be within the range [0, 7]');
    }
    squareEls[row][col].classList.add('check-highlight');
  }
}