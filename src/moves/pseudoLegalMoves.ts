// bloom-deps:
import { Board, Color, Move, CastlingRights } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  enPassantTarget: { row: number; col: number } | null,
  castlingRights: CastlingRights
): Move[] {
  try {
    const piece = board[row]?.[col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.color !== color) {
      return [];
    }

    switch (piece.type) {
      case 'pawn': {
        try {
          return getPawnMoves(board, row, col, color, enPassantTarget);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error generating pawn moves at [${row}][${col}]: ${err}`);
        }
      }

      case 'knight': {
        try {
          return getKnightMoves(board, row, col, color);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error generating knight moves at [${row}][${col}]: ${err}`);
        }
      }

      case 'bishop': {
        try {
          return getBishopMoves(board, row, col, color);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error generating bishop moves at [${row}][${col}]: ${err}`);
        }
      }

      case 'rook': {
        try {
          return getRookMoves(board, row, col, color);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error generating rook moves at [${row}][${col}]: ${err}`);
        }
      }

      case 'queen': {
        try {
          return getQueenMoves(board, row, col, color);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error generating queen moves at [${row}][${col}]: ${err}`);
        }
      }

      case 'king': {
        try {
          const basicMoves = getKingBasicMoves(board, row, col, color);
          const castling = getCastlingMoves(board, color, castlingRights);
          return [...basicMoves, ...castling];
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error generating king moves at [${row}][${col}]: ${err}`);
        }
      }

      default: {
        return [];
      }
    }
  } catch (err) {
    throw new Error(`getPseudoLegalMoves: unexpected error for piece at [${row}][${col}]: ${err}`);
  }
}