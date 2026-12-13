// bloom-deps:
import type { Piece, Position, Move, Color } from '../types';
import { generateAllMoves } from '../moves/generateAllMoves';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from './isInCheck';
import { isFlyingGeneral } from './isFlyingGeneral';

export function getValidMoves(
  board: (Piece | null)[][],
  pos: Position,
  activeColor: Color
): Move[] {
  try {
    const piece = board[pos.row]?.[pos.col] ?? null;

    if (piece === null) {
      return [];
    }

    if (piece.color !== activeColor) {
      return [];
    }

    let pseudoLegalMoves: Move[];
    try {
      pseudoLegalMoves = generateAllMoves(board, pos);
    } catch (err) {
      throw new Error(
        `getValidMoves: error generating pseudo-legal moves for pos (${pos.row},${pos.col}): ${err}`
      );
    }

    const legalMoves: Move[] = [];

    for (const move of pseudoLegalMoves) {
      try {
        const newBoard = applyMove(board, move);

        let inCheck: boolean;
        try {
          inCheck = isInCheck(newBoard, activeColor);
        } catch (err) {
          throw new Error(
            `getValidMoves: error checking isInCheck after move from (${move.from.row},${move.from.col}) to (${move.to.row},${move.to.col}): ${err}`
          );
        }

        if (inCheck) {
          continue;
        }

        let flyingGeneral: boolean;
        try {
          flyingGeneral = isFlyingGeneral(newBoard);
        } catch (err) {
          throw new Error(
            `getValidMoves: error checking isFlyingGeneral after move from (${move.from.row},${move.from.col}) to (${move.to.row},${move.to.col}): ${err}`
          );
        }

        if (flyingGeneral) {
          continue;
        }

        legalMoves.push(move);
      } catch (err) {
        throw new Error(
          `getValidMoves: error applying move from (${move.from.row},${move.from.col}) to (${move.to.row},${move.to.col}): ${err}`
        );
      }
    }

    return legalMoves;
  } catch (err) {
    throw new Error(`getValidMoves: unexpected error: ${err}`);
  }
}