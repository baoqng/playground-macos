// bloom-deps:
import { BoardState, Square, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getBishopMoves(board: BoardState, square: Square): Move[] {
  const moves: Move[] = [];
  const piece = board.board[square.row][square.col];

  if (!piece) {
    return moves;
  }

  const directions = [
    { rowDelta: -1, colDelta: -1 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: 1, colDelta: 1 },
  ];

  for (const direction of directions) {
    let currentRow = square.row + direction.rowDelta;
    let currentCol = square.col + direction.colDelta;

    while (isInBounds(currentRow, currentCol)) {
      const targetPiece = board.board[currentRow][currentCol];

      if (targetPiece !== null) {
        if (targetPiece.color !== piece.color) {
          moves.push({
            from: { row: square.row, col: square.col },
            to: { row: currentRow, col: currentCol },
            capture: true,
          });
        }
        break;
      }

      moves.push({
        from: { row: square.row, col: square.col },
        to: { row: currentRow, col: currentCol },
      });

      currentRow += direction.rowDelta;
      currentCol += direction.colDelta;
    }
  }

  return moves;
}