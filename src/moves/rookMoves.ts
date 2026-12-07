// bloom-deps:
import { BoardState, Move, Position } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getRookMoves(board: BoardState, position: Position): Move[] {
  const moves: Move[] = [];

  if (!board || !position) {
    return moves;
  }

  const { row, col } = position;

  if (!isInBounds(row, col)) {
    return moves;
  }

  const piece = board[row]?.[col];
  if (!piece) {
    return moves;
  }

  const directions: Array<{ rowDelta: number; colDelta: number }> = [
    { rowDelta: 1, colDelta: 0 },
    { rowDelta: -1, colDelta: 0 },
    { rowDelta: 0, colDelta: 1 },
    { rowDelta: 0, colDelta: -1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    let currentRow = row + rowDelta;
    let currentCol = col + colDelta;

    while (isInBounds(currentRow, currentCol)) {
      const targetSquare = board[currentRow]?.[currentCol];

      if (targetSquare === undefined) {
        break;
      }

      if (targetSquare === null) {
        moves.push({
          from: { row, col },
          to: { row: currentRow, col: currentCol },
        });
      } else {
        if (targetSquare.color !== piece.color) {
          moves.push({
            from: { row, col },
            to: { row: currentRow, col: currentCol },
          });
        }
        break;
      }

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}