// bloom-deps:
import { Board, Position, Move, CastlingRights } from '../types';
import { getPseudoLegalMoves } from './getPseudoLegalMoves';
import { filterLegalMoves } from './filterLegalMoves';

export function getLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  if (!board || board.length !== 8 || board.some(row => !row || row.length !== 8)) {
    throw new Error('Board dimensions are not 8×8');
  }

  if (
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error('Position references an out-of-bounds row or column');
  }

  const piece = board[position.row][position.col];
  if (piece === null || piece === undefined) {
    throw new Error('The square at position contains no piece');
  }

  const pseudoLegalMoves = getPseudoLegalMoves(board, position, enPassantTarget, castlingRights);
  const legalMoves = filterLegalMoves(board, pseudoLegalMoves, piece.color);

  return legalMoves;
}