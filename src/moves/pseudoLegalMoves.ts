// bloom-deps:
import { BoardState, Square, Move, PieceType, Color } from '../types';
import { getPawnMoves } from './pawnMoves';
import { getKnightMoves } from './knightMoves';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';
import { getQueenMoves } from './queenMoves';
import { getKingBasicMoves } from './kingBasicMoves';
import { getCastlingMoves } from './castlingMoves';

export function getPseudoLegalMoves(state: BoardState, from: Square): Move[] {
  if (from.row < 0 || from.row > 7 || from.col < 0 || from.col > 7) {
    throw new Error(`Square out of bounds: row=${from.row}, col=${from.col}`);
  }

  const piece = state.board[from.row][from.col];

  if (piece === null) {
    throw new Error(`No piece at square: row=${from.row}, col=${from.col}`);
  }

  if (piece.color !== state.activeColor) {
    throw new Error(
      `Piece color ${piece.color} does not match activeColor ${state.activeColor}`
    );
  }

  const { board, castlingRights, enPassantTarget, activeColor } = state;

  switch (piece.type) {
    case PieceType.Pawn:
      return getPawnMoves(board, from, activeColor, enPassantTarget);

    case PieceType.Knight:
      return getKnightMoves(board, from, activeColor);

    case PieceType.Bishop:
      return getBishopMoves(board, from, activeColor);

    case PieceType.Rook:
      return getRookMoves(board, from, activeColor);

    case PieceType.Queen:
      return getQueenMoves(board, from, activeColor);

    case PieceType.King: {
      const basicMoves = getKingBasicMoves(board, from, activeColor);
      const castlingMovesResult = getCastlingMoves(state, activeColor);
      return [...basicMoves, ...castlingMovesResult];
    }

    default:
      return [];
  }
}