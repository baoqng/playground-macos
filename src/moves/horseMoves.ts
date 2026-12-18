// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getHorseMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row: R, col: C } = pos;

  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  const piece = board[R][C];
  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const horseColor = piece.color;
  const moves: Move[] = [];

  const candidates: Array<{ tR: number; tC: number; blockR: number; blockC: number }> = [
    { tR: R - 2, tC: C - 1, blockR: R - 1, blockC: C },
    { tR: R - 2, tC: C + 1, blockR: R - 1, blockC: C },
    { tR: R + 2, tC: C - 1, blockR: R + 1, blockC: C },
    { tR: R + 2, tC: C + 1, blockR: R + 1, blockC: C },
    { tR: R - 1, tC: C - 2, blockR: R, blockC: C - 1 },
    { tR: R - 1, tC: C + 2, blockR: R, blockC: C + 1 },
    { tR: R + 1, tC: C - 2, blockR: R, blockC: C - 1 },
    { tR: R + 1, tC: C + 2, blockR: R, blockC: C + 1 },
  ];

  for (const { tR, tC, blockR, blockC } of candidates) {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (blockR < 0 || blockR > 9 || blockC < 0 || blockC > 8) {
      continue;
    }

    if (board[blockR][blockC] !== null) {
      continue;
    }

    const target = board[tR][tC];
    if (target !== null && target.color === horseColor) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}