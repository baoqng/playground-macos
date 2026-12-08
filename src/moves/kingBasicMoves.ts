// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

const KING_OFFSETS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

export function getKingBasicMoves(
  board: (Piece | null)[][],
  position: Position,
  color: Color
): Move[] {
  const moves: Move[] = [];

  for (const [rowOffset, colOffset] of KING_OFFSETS) {
    const toRow = position.row + rowOffset;
    const toCol = position.col + colOffset;

    if (!isInBounds(toRow, toCol)) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: position.row, col: position.col },
      to: { row: toRow, col: toCol },
    };

    moves.push(move);
  }

  return moves;
}