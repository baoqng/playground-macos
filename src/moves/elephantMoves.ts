// bloom-deps:
import { Piece, Position, Color } from '../types';

export function getElephantMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Position[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const { row, col } = pos;
  const moves: Position[] = [];

  const diagonals = [
    { dr: -2, dc: -2, blockDr: -1, blockDc: -1 },
    { dr: -2, dc: +2, blockDr: -1, blockDc: +1 },
    { dr: +2, dc: -2, blockDr: +1, blockDc: -1 },
    { dr: +2, dc: +2, blockDr: +1, blockDc: +1 },
  ];

  for (const { dr, dc, blockDr, blockDc } of diagonals) {
    const destRow = row + dr;
    const destCol = col + dc;
    const blockRow = row + blockDr;
    const blockCol = col + blockDc;

    // Check destination is within board bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check river constraint
    if (color === 'red' && (destRow < 5 || destRow > 9)) {
      continue;
    }
    if (color === 'black' && (destRow < 0 || destRow > 4)) {
      continue;
    }

    // Check blocking cell (elephant eye) is within bounds and null
    if (blockRow < 0 || blockRow > 9 || blockCol < 0 || blockCol > 8) {
      continue;
    }
    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    // Check destination cell: must be null or opposite color
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    moves.push({ row: destRow, col: destCol });
  }

  return moves;
}