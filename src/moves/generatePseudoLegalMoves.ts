// bloom-deps:
import { BoardState, Move } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function generatePseudoLegalMoves(state: BoardState): Move[] {
  const { board, activeColor, castlingRights, enPassantTarget } = state;

  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('state.board must be an 8×8 array structure');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('state.board must be an 8×8 array structure');
    }
  }

  const moves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece === null) continue;

      if (piece.type === undefined || piece.color === undefined) {
        throw new Error('state.board contains invalid Piece objects with undefined type or color');
      }

      if (piece.color !== activeColor) continue;

      const pos = { row, col };

      switch (piece.type) {
        case 'pawn': {
          const pawnMoves = getPawnMoves(board, pos, activeColor, enPassantTarget);
          moves.push(...pawnMoves);
          break;
        }
        case 'knight': {
          const knightMoves = getKnightMoves(board, pos, activeColor);
          moves.push(...knightMoves);
          break;
        }
        case 'bishop': {
          const bishopMoves = getBishopMoves(board, pos, activeColor);
          moves.push(...bishopMoves);
          break;
        }
        case 'rook': {
          const rookMoves = getRookMoves(board, pos, activeColor);
          moves.push(...rookMoves);
          break;
        }
        case 'queen': {
          const queenMoves = getQueenMoves(board, pos, activeColor);
          moves.push(...queenMoves);
          break;
        }
        case 'king': {
          const kingMoves = getKingBasicMoves(board, pos, activeColor);
          moves.push(...kingMoves);
          const castlingMovesResult = getCastlingMoves(board, activeColor, castlingRights, isSquareAttacked);
          moves.push(...castlingMovesResult);
          break;
        }
      }
    }
  }

  return moves;
}