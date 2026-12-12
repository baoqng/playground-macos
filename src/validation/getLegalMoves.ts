// bloom-deps:
import { BoardState, Position, Color, Move } from '../types';
import { generatePieceMoves } from '../moves/generatePieceMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from './isInCheck';

export function getLegalMoves(board: BoardState, pos: Position, currentTurn: Color): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.color !== currentTurn) {
    return [];
  }

  const pseudoLegalMoves = generatePieceMoves(board, pos);

  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    const newBoard = applyMove(board, move);
    const inCheck = isInCheck(newBoard, currentTurn);
    if (!inCheck) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}