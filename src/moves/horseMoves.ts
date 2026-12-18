// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const { row: R, col: C } = pos;
  const color = piece.color;

  const candidates: Array<{ blockRow: number; blockCol: number; targetRow: number; targetCol: number }> = [
    { blockRow: R - 1, blockCol: C,     targetRow: R - 2, targetCol: C - 1 },
    { blockRow: R - 1, blockCol: C,     targetRow: R - 2, targetCol: C + 1 },
    { blockRow: R + 1, blockCol: C,     targetRow: R + 2, targetCol: C - 1 },
    { blockRow: R + 1, blockCol: C,     targetRow: R + 2, targetCol: C + 1 },
    { blockRow: R,     blockCol: C - 1, targetRow: R - 1, targetCol: C - 2 },
    { blockRow: R,     blockCol: C + 1, targetRow: R - 1, targetCol: C + 2 },
    { blockRow: R,     blockCol: C - 1, targetRow: R + 1, targetCol: C - 2 },
    { blockRow: R,     blockCol: C + 1, targetRow: R + 1, targetCol: C + 2 },
  ];

  const moves: Move[] = [];

  for (const { blockRow, blockCol, targetRow, targetCol } of candidates) {
    // Check blocking point is in bounds
    if (blockRow < 0 || blockRow > 9 || blockCol < 0 || blockCol > 8) {
      continue;
    }

    // Check blocking point is not occupied
    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    // Check target is in bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // Check target is empty or occupied by opponent
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}