// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate position bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece exists and has color
  const piece = board[row][col];
  if (piece === null || piece === undefined) {
    return [];
  }
  if (piece.color === undefined) {
    return [];
  }

  // Validate piece is a horse
  if (piece.type !== 'horse') {
    return [];
  }

  const moves: Move[] = [];

  // Define all 8 horse move candidates: [tR, tC, legR, legC]
  const candidates: Array<[number, number, number, number]> = [
    [row - 2, col - 1, row - 1, col],
    [row - 2, col + 1, row - 1, col],
    [row + 2, col - 1, row + 1, col],
    [row + 2, col + 1, row + 1, col],
    [row - 1, col - 2, row, col - 1],
    [row + 1, col - 2, row, col - 1],
    [row - 1, col + 2, row, col + 1],
    [row + 1, col + 2, row, col + 1],
  ];

  for (const [tR, tC, legR, legC] of candidates) {
    // Check target within bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check blocking leg is empty
    const legPiece = board[legR][legC];
    if (legPiece !== null) {
      continue;
    }

    // Check target is empty or opponent
    const targetPiece = board[tR][tC];
    if (targetPiece !== null && targetPiece.color === piece.color) {
      continue;
    }

    moves.push({
      from: pos,
      to: { row: tR, col: tC },
    });
  }

  return moves;
}