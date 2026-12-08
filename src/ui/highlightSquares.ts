// bloom-deps:
import { Position } from '../types';

export function highlightSquares(
  squareEls: HTMLElement[][],
  selectedPos: Position | null,
  legalMovePositions: Position[]
): void {
  for (let row = 0; row < squareEls.length; row++) {
    for (let col = 0; col < squareEls[row].length; col++) {
      squareEls[row][col].classList.remove('selected');
      squareEls[row][col].classList.remove('highlight');
    }
  }

  if (selectedPos !== null) {
    squareEls[selectedPos.row][selectedPos.col].classList.add('selected');
  }

  for (const pos of legalMovePositions) {
    squareEls[pos.row][pos.col].classList.add('highlight');
  }
}