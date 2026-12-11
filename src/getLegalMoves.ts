// bloom-deps:
import { Board, Position, Move } from './types';
import { getRawMoves } from './moves/getRawMoves';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { isFlyingGeneralViolation } from './isFlyingGeneralViolation';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  try {
    // Bounds check: if position is out of bounds, return empty
    if (
      pos.row < 0 ||
      pos.row >= board.length ||
      pos.col < 0 ||
      pos.col >= (board[0]?.length ?? 0)
    ) {
      return [];
    }

    const piece = board[pos.row][pos.col];
    if (piece === null || piece === undefined) {
      return [];
    }

    let rawTargets: Position[];
    try {
      rawTargets = getRawMoves(board, pos);
    } catch (err) {
      return [];
    }

    const legalMoves: Move[] = [];

    for (const t of rawTargets) {
      try {
        const targetCell = board[t.row][t.col];
        const captured = targetCell ?? null;

        const move: Move = {
          from: pos,
          to: t,
          captured,
        };

        let newBoard: Board;
        try {
          newBoard = applyMove(board, move);
        } catch (err) {
          continue;
        }

        let ownGeneralInCheck: boolean;
        try {
          ownGeneralInCheck = isInCheck(newBoard, piece.color);
        } catch (err) {
          continue;
        }

        let flyingGeneral: boolean;
        try {
          flyingGeneral = isFlyingGeneralViolation(newBoard);
        } catch (err) {
          continue;
        }

        if (!ownGeneralInCheck && !flyingGeneral) {
          legalMoves.push(move);
        }
      } catch (err) {
        continue;
      }
    }

    return legalMoves;
  } catch (err) {
    return [];
  }
}