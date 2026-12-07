import { Position } from '../types';

const SELECTED_CLASS = 'highlight-selected';
const LEGAL_MOVE_CLASS = 'highlight-legal-move';

function getSquareElement(boardElement: HTMLElement, position: Position): HTMLElement | null {
  if (!boardElement) {
    return null;
  }
  const square = boardElement.querySelector(
    `[data-row="${position.row}"][data-col="${position.col}"]`
  );
  if (!square) {
    return null;
  }
  return square as HTMLElement;
}

export function highlightSquares(
  boardElement: HTMLElement,
  selectedPosition: Position | null,
  legalMovePositions: Position[]
): void {
  if (!boardElement) {
    return;
  }

  // Remove all existing highlight classes from every square
  const allSquares = boardElement.querySelectorAll(`[data-row][data-col]`);
  allSquares.forEach((square) => {
    square.classList.remove(SELECTED_CLASS);
    square.classList.remove(LEGAL_MOVE_CLASS);
    square.classList.remove('highlight');
  });

  // Also clear classes from all direct child elements (in case they don't have data attributes)
  const allChildren = boardElement.querySelectorAll('*');
  allChildren.forEach((child) => {
    child.classList.remove(SELECTED_CLASS);
    child.classList.remove(LEGAL_MOVE_CLASS);
    child.classList.remove('highlight');
  });

  // Add selected highlight class to the selected position
  if (selectedPosition !== null && selectedPosition !== undefined) {
    const selectedSquare = getSquareElement(boardElement, selectedPosition);
    if (selectedSquare !== null) {
      selectedSquare.classList.add(SELECTED_CLASS);
    }
  }

  // Add legal move highlight class to each legal move position
  if (Array.isArray(legalMovePositions)) {
    for (const position of legalMovePositions) {
      if (position === null || position === undefined) {
        continue;
      }
      const legalSquare = getSquareElement(boardElement, position);
      if (legalSquare !== null) {
        legalSquare.classList.add(LEGAL_MOVE_CLASS);
      }
    }
  }
}