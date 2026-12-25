// bloom-deps:
import { Piece, Position } from '../types';

export function getSoldierMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const { row, col } = pos;
  const color = piece.color;
  const candidates: Position[] = [];

  if (color === 'red') {
    if (row >= 5) {
      // Before crossing river: can only move forward (row - 1)
      candidates.push({ row: row - 1, col });
    } else {
      // After crossing river: forward + lateral
      candidates.push({ row: row - 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  } else {
    // black
    if (row <= 4) {
      // Before crossing river: can only move forward (row + 1)
      candidates.push({ row: row + 1, col });
    } else {
      // After crossing river: forward + lateral
      candidates.push({ row: row + 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  }

  return candidates.filter(({ row: tRow, col: tCol }) => {
    if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
      return false;
    }
    const target = board[tRow][tCol];
    return target === null || target.color !== color;
  });
}