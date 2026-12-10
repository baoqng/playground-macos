// bloom-deps:

import { Board, Square, Move, GameState } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(
  board: Board,
  from: Square,
  enPassantTarget: Square | null,
  castlingRights: GameState['castlingRights']
): Move[] {
  try {
    const piece = board[from.row][from.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    switch (piece.type) {
      case 'pawn': {
        try {
          return getPawnMoves(board, from, enPassantTarget);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error getting pawn moves: ${err}`);
        }
      }
      case 'knight': {
        try {
          return getKnightMoves(board, from);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error getting knight moves: ${err}`);
        }
      }
      case 'bishop': {
        try {
          return getBishopMoves(board, from);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error getting bishop moves: ${err}`);
        }
      }
      case 'rook': {
        try {
          return getRookMoves(board, from);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error getting rook moves: ${err}`);
        }
      }
      case 'queen': {
        try {
          return getQueenMoves(board, from);
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error getting queen moves: ${err}`);
        }
      }
      case 'king': {
        try {
          const basicMoves = getKingBasicMoves(board, from);
          const castlingMoves = getCastlingMoves(board, castlingRights, piece.color);
          return [...basicMoves, ...castlingMoves];
        } catch (err) {
          throw new Error(`getPseudoLegalMoves: error getting king moves: ${err}`);
        }
      }
      default: {
        return [];
      }
    }
  } catch (err) {
    throw new Error(`getPseudoLegalMoves: unexpected error: ${err}`);
  }
}