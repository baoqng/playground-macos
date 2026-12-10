// bloom-deps:
import { Board, Position, GameState, Move } from '../types';
import { getPseudoLegalMoves } from './getPseudoLegalMoves';
import { applyMove } from '../applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(
  board: Board,
  pos: Position,
  enPassantTarget: Position | null,
  castlingRights: GameState['castlingRights']
): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const pseudoLegalMoves = getPseudoLegalMoves(board, pos, enPassantTarget, castlingRights);

  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    const newBoard = applyMove(board, move);
    if (!isInCheck(newBoard, piece.color)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}