// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getBishopMoves(board: (Piece | null)[][], position: Position, color: Color): Move[] {
  const moves: Move[] = [];
  const directions = [
    { dRow: 1, dCol: 1 },
    { dRow: 1, dCol: -1 },
    { dRow: -1, dCol: 1 },
    { dRow: -1, dCol: -1 },
  ];

  for (const { dRow, dCol } of directions) {
    let currentRow = position.row + dRow;
    let currentCol = position.col + dCol;

    while (isInBounds(currentRow, currentCol)) {
      const target = board[currentRow][currentCol];

      if (target === null) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (target.color !== color) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
        });
        break;
      } else {
        break;
      }

      currentRow += dRow;
      currentCol += dCol;
    }
  }

  return moves;
}