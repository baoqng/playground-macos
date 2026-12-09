// bloom-deps:
import { Board, Position, GameState, Move } from '../types';
import { getPawnMoves } from './getPawnMoves';
import { getEnPassantMoves } from './getEnPassantMoves';
import { getKnightMoves } from './getKnightMoves';
import { getBishopMoves } from './getBishopMoves';
import { getRookMoves } from './getRookMoves';
import { getQueenMoves } from './getQueenMoves';
import { getKingBasicMoves } from './getKingBasicMoves';
import { getCastlingMoves } from './getCastlingMoves';

export function getPseudoLegalMoves(
  board: Board,
  pos: Position,
  state: GameState
): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece) {
    return [];
  }

  switch (piece.type) {
    case 'pawn': {
      const pawnMoves = getPawnMoves(board, pos);
      const enPassantMoves = getEnPassantMoves(board, pos, state.enPassantTarget);
      return [...pawnMoves, ...enPassantMoves];
    }
    case 'knight': {
      return getKnightMoves(board, pos);
    }
    case 'bishop': {
      return getBishopMoves(board, pos);
    }
    case 'rook': {
      return getRookMoves(board, pos);
    }
    case 'queen': {
      return getQueenMoves(board, pos);
    }
    case 'king': {
      const basicMoves = getKingBasicMoves(board, pos);
      const castlingMoves = getCastlingMoves(board, state.castlingRights, piece.color);
      return [...basicMoves, ...castlingMoves];
    }
    default: {
      return [];
    }
  }
}