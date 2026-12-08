// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getRookMoves(board: Board, position: Position, color: Color): Move[] {
  const moves: Move[] = [];
  const directions = [
    { rowDelta: 1, colDelta: 0 },
    { rowDelta: -1, colDelta: 0 },
    { rowDelta: 0, colDelta: 1 },
    { rowDelta: 0, colDelta: -1 },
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