// bloom-deps:
import { Piece, Position, Color, Move } from '../types';

export function getKingBasicMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Move[] {
  const moves: Move[] = [];
  const directions = [
    { rowDelta: -1, colDelta: -1 },
    { rowDelta: -1, colDelta:  0 },
    { rowDelta: -1, colDelta:  1 },
    { rowDelta:  0, colDelta: -1 },
    { rowDelta:  0, colDelta:  1 },
    { rowDelta:  1, colDelta: -1 },
    { rowDelta:  1, colDelta:  0 },
    { rowDelta:  1, colDelta:  1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    const toRow = pos.row + rowDelta;
    const toCol = pos.col + colDelta;

    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    };

    moves.push(move);
  }

  return moves;
}