// bloom-deps:
import { Board, Position, Color, Move, Piece } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (board == null || board === undefined) {
      return [];
    }

    const { row: R, col: C } = pos;

    if (R < 0 || R > 9 || C < 0 || C > 8) {
      return [];
    }

    const redRows = new Set([5, 6, 7, 8, 9]);
    const blackRows = new Set([0, 1, 2, 3, 4]);

    const candidates: Array<{ destR: number; destC: number; blockR: number; blockC: number }> = [
      { destR: R - 2, destC: C - 2, blockR: R - 1, blockC: C - 1 },
      { destR: R - 2, destC: C + 2, blockR: R - 1, blockC: C + 1 },
      { destR: R + 2, destC: C - 2, blockR: R + 1, blockC: C - 1 },
      { destR: R + 2, destC: C + 2, blockR: R + 1, blockC: C + 1 },
    ];

    const moves: Move[] = [];

    for (const { destR, destC, blockR, blockC } of candidates) {
      try {
        if (destR < 0 || destR > 9 || destC < 0 || destC > 8) {
          continue;
        }

        if (color === 'red' && !redRows.has(destR)) {
          continue;
        }
        if (color === 'black' && !blackRows.has(destR)) {
          continue;
        }

        let blockingPiece: Piece | null = null;
        try {
          if (
            blockR < 0 || blockR > 9 || blockC < 0 || blockC > 8
          ) {
            continue;
          }
          if (board[blockR] == null) {
            continue;
          }
          blockingPiece = board[blockR][blockC] ?? null;
        } catch (blockErr) {
          continue;
        }

        if (blockingPiece !== null) {
          continue;
        }

        let destPiece: Piece | null = null;
        try {
          if (board[destR] == null) {
            continue;
          }
          destPiece = board[destR][destC] ?? null;
        } catch (destErr) {
          continue;
        }

        if (destPiece !== null && destPiece.color === color) {
          continue;
        }

        const move: Move = {
          from: { row: R, col: C },
          to: { row: destR, col: destC },
        };

        if (destPiece !== null) {
          move.captured = destPiece;
        }

        moves.push(move);
      } catch (candidateErr) {
        continue;
      }
    }

    return moves;
  } catch (err) {
    return [];
  }
}