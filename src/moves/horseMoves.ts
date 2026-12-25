// bloom-deps:
import { Piece, Position } from '../types';

export function getHorseMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const { row: R, col: C } = pos;
  const piece = board[R][C];

  if (!piece || piece.type !== 'horse') {
    return [];
  }

  const horseColor = piece.color;

  const moves: Array<{ dR: number; dC: number; legRow: number; legCol: number }> = [
    { dR: -2, dC: -1, legRow: R - 1, legCol: C },
    { dR: -2, dC: +1, legRow: R - 1, legCol: C },
    { dR: +2, dC: -1, legRow: R + 1, legCol: C },
    { dR: +2, dC: +1, legRow: R + 1, legCol: C },
    { dR: -1, dC: -2, legRow: R, legCol: C - 1 },
    { dR: -1, dC: +2, legRow: R, legCol: C + 1 },
    { dR: +1, dC: -2, legRow: R, legCol: C - 1 },
    { dR: +1, dC: +2, legRow: R, legCol: C + 1 },
  ];

  const result: Position[] = [];

  for (const { dR, dC, legRow, legCol } of moves) {
    const tR = R + dR;
    const tC = C + dC;

    // Check destination bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check leg bounds and blocking
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }

    if (board[legRow][legCol] !== null) {
      continue;
    }

    // Check destination: must be empty or opposite color
    const dest = board[tR][tC];
    if (dest !== null && dest.color === horseColor) {
      continue;
    }

    result.push({ row: tR, col: tC });
  }

  return result;
}