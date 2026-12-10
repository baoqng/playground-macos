// bloom-deps:
import { Piece, Position, Color, Move } from '../types';

export function getBishopMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Move[] {
  const moves: Move[] = [];
  const directions = [
    { rowDelta: 1, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: -1, colDelta: -1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    let currentRow = pos.row + rowDelta;
    let currentCol = pos.col + colDelta;

    while (currentRow >= 0 && currentRow <= 7 && currentCol >= 0 && currentCol <= 7) {
      const targetPiece = board[currentRow][currentCol];

      if (targetPiece === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (targetPiece.color !== color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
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