// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;
  const piece = board[R][C];

  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const moves: Move[] = [];

  // Each entry: [blockerDR, blockerDC, targetDR, targetDC]
  const patterns: [number, number, number, number][] = [
    [-1, 0, -2, -1],
    [-1, 0, -2, +1],
    [+1, 0, +2, -1],
    [+1, 0, +2, +1],
    [0, -1, -1, -2],
    [0, +1, -1, +2],
    [0, -1, +1, -2],
    [0, +1, +1, +2],
  ];

  for (const [bDR, bDC, tDR, tDC] of patterns) {
    const bR = R + bDR;
    const bC = C + bDC;

    // Check blocker in bounds
    if (bR < 0 || bR > 9 || bC < 0 || bC > 8) {
      continue;
    }

    // Blocker must be empty
    if (board[bR][bC] !== null) {
      continue;
    }

    const tR = R + tDR;
    const tC = C + tDC;

    // Check target in bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    const targetPiece = board[tR][tC];

    // Target must be empty or occupied by opponent
    if (targetPiece !== null && targetPiece.color === piece.color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: tR, col: tC },
      captured: targetPiece !== null ? targetPiece : null,
    });
  }

  return moves;
}