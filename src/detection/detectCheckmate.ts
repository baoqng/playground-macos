// bloom-deps:
import { Board, Color, CastlingRights, Position } from '../types';
import { isKingInCheck } from './isKingInCheck';
import { getAllLegalMovesForColor } from '../moves/getAllLegalMovesForColor';

export function detectCheckmate(
  board: Board,
  color: Color,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): boolean {
  if (!isKingInCheck(board, color)) {
    return false;
  }

  const legalMoves = getAllLegalMovesForColor(board, color, enPassantTarget, castlingRights);

  return legalMoves.length === 0;
}