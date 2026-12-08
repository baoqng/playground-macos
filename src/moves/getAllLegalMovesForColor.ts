// bloom-deps:
import { Board, Color, Move, CastlingRights, Position } from '../types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMovesForColor(
  board: Board,
  color: Color,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color) {
        const position: Position = { row, col };
        const legalMoves = getLegalMoves(board, position, enPassantTarget, castlingRights);
        allMoves.push(...legalMoves);
      }
    }
  }

  return allMoves;
}