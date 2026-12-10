// bloom-deps:
import { Board, Color, Move, CastlingRights } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isKingInCheck } from '../detection/isKingInCheck';

export function getLegalMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  enPassantTarget: { row: number; col: number } | null,
  castlingRights: CastlingRights
): Move[] {
  try {
    const piece = board[row] != null ? board[row][col] : null;

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.color !== color) {
      return [];
    }

    let pseudoMoves: Move[];
    try {
      pseudoMoves = getPseudoLegalMoves(board, row, col, color, enPassantTarget, castlingRights);
    } catch (err) {
      throw new Error(`getLegalMoves: failed to get pseudo-legal moves for [${row}][${col}]: ${err}`);
    }

    const legalMoves: Move[] = [];

    for (const move of pseudoMoves) {
      try {
        let newBoard: Board;
        try {
          newBoard = applyMove(board, move);
        } catch (err) {
          throw new Error(`getLegalMoves: failed to apply move from [${move.fromRow}][${move.fromCol}] to [${move.toRow}][${move.toCol}]: ${err}`);
        }

        let kingInCheck: boolean;
        try {
          kingInCheck = isKingInCheck(newBoard, color);
        } catch (err) {
          throw new Error(`getLegalMoves: failed to check if king is in check after move: ${err}`);
        }

        if (!kingInCheck) {
          legalMoves.push(move);
        }
      } catch (err) {
        throw new Error(`getLegalMoves: error processing move: ${err}`);
      }
    }

    return legalMoves;
  } catch (err) {
    throw new Error(`getLegalMoves: unexpected error: ${err}`);
  }
}