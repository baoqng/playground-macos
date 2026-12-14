// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { generatePieceMoves } from '../moves/generatePieceMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from './isInCheck';
import { isFlyingGeneral } from './isFlyingGeneral';

export function getLegalMovesForPiece(
  board: Board,
  pos: Position,
  color: Color
): Move[] {
  const cell = board[pos.row][pos.col];

  if (cell === null || cell.color !== color) {
    return [];
  }

  const pseudoLegalMoves = generatePieceMoves(board, pos);
  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    const newBoard = applyMove(board, move);

    if (isInCheck(newBoard, color)) {
      continue;
    }

    if (isFlyingGeneral(newBoard)) {
      continue;
    }

    legalMoves.push(move);
  }

  return legalMoves;
}