// bloom-deps:
import { Piece, Position } from '../types';

export function getElephantMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const { row, col } = pos;
  const color = piece.color;

  const candidates = [
    { dr: -2, dc: -2, eyeR: row - 1, eyeC: col - 1 },
    { dr: -2, dc: +2, eyeR: row - 1, eyeC: col + 1 },
    { dr: +2, dc: -2, eyeR: row + 1, eyeC: col - 1 },
    { dr: +2, dc: +2, eyeR: row + 1, eyeC: col + 1 },
  ];

  const result: Position[] = [];

  for (const { dr, dc, eyeR, eyeC } of candidates) {
    const tR = row + dr;
    const tC = col + dc;

    // Check board bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check river boundary
    if (color === 'red' && (tR < 5 || tR > 9)) {
      continue;
    }
    if (color === 'black' && (tR < 0 || tR > 4)) {
      continue;
    }

    // Check eye is not blocked
    if (board[eyeR][eyeC] !== null) {
      continue;
    }

    // Check destination is empty or occupied by opponent
    const destPiece = board[tR][tC];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    result.push({ row: tR, col: tC });
  }

  return result;
}