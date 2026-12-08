// bloom-deps:
import { BoardState, Position, Move, PieceType, Color } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(state: BoardState, position: Position): Move[] {
  const { board, activeColor, enPassantTarget } = state;
  const piece = board[position.row][position.col];

  if (piece === null) {
    return [];
  }

  if (piece.color !== activeColor) {
    return [];
  }

  switch (piece.type) {
    case PieceType.Pawn:
      return getPawnMoves(board, position, piece.color, enPassantTarget);

    case PieceType.Knight:
      return getKnightMoves(board, position, piece.color);

    case PieceType.Bishop:
      return getBishopMoves(board, position, piece.color);

    case PieceType.Rook:
      return getRookMoves(board, position, piece.color);

    case PieceType.Queen:
      return getQueenMoves(board, position, piece.color);

    case PieceType.King: {
      const basicMoves = getKingBasicMoves(board, position, piece.color);
      const castlingMoves = getCastlingMoves(state, piece.color);
      return [...basicMoves, ...castlingMoves];
    }

    default:
      return [];
  }
}