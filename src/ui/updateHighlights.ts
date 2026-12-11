// bloom-deps:
import { Position } from '../types';

export function updateHighlights(
  cells: HTMLDivElement[][],
  selectedPos: Position | null,
  legalMovePositions: Position[]
): void {
  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const cell = cells[row][col];
      if (cell) {
        cell.classList.remove('selected');
        cell.classList.remove('legal-move');
      }
    }
  }

  if (selectedPos !== null) {
    const selectedCell = cells[selectedPos.row][selectedPos.col];
    if (selectedCell) {
      selectedCell.classList.add('selected');
    }
  }

  for (const pos of legalMovePositions) {
    const cell = cells[pos.row][pos.col];
    if (cell) {
      cell.classList.add('legal-move');
    }
  }
}