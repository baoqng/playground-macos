import { Board, Position, Move } from '../types';
import { getRawMoves } from './getRawMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isFlyingGeneral } from '../detection/isFlyingGeneral';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece === undefined) {
    return [];
  }

  const rawMoves = getRawMoves(board, pos);
  const legalMoves: Move[] = [];

  for (const move of rawMoves) {
    const newBoard = applyMove(board, move);
    if (isInCheck(newBoard, piece.color)) {
      continue;
    }
    if (isFlyingGeneral(newBoard)) {
      continue;
    }
    legalMoves.push(move);
  }

  return legalMoves;
}