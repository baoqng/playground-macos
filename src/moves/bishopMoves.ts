// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getBishopMoves(board: Board, position: Position, color: Color): Move[] {
  if (!board || board.length !== 8 || board.some(row => !row || row.length !== 8)) {
    throw new Error('board must be an 8×8 2D array');
  }

  if (
    position.row < 0 || position.row > 7 ||
    position.col < 0 || position.col > 7
  ) {
    throw new Error('position.row and position.col must be in range [0, 7]');
  }

  const moves: Move[] = [];
  const directions = [
    { rowDelta: 1, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: -1, colDelta: -1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    let currentRow = position.row + rowDelta;
    let currentCol = position.col + colDelta;

    while (isInBounds(currentRow, currentCol)) {
      const targetSquare = board[currentRow][currentCol];

      if (targetSquare === null) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (targetSquare.color !== color) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
          capturedPiecePos: { row: currentRow, col: currentCol },
        });
        break;
      } else {
        break;
      }

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}