import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getRookMoves(
  board: (Piece | null)[][],
  position: Position,
  color: Color
): Move[] {
  const moves: Move[] = [];
  const directions: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const [dRow, dCol] of directions) {
    let currentRow = position.row + dRow;
    let currentCol = position.col + dCol;

    while (isInBounds(currentRow, currentCol) && board[currentRow] !== undefined && board[currentRow][currentCol] !== undefined) {
      const targetPiece = board[currentRow][currentCol];

      if (targetPiece === null) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (targetPiece.color !== color) {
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