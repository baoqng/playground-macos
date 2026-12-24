import { Board, Position, Move } from '../types';
import { getRawMoves } from './rawMoves';
import { cloneBoard } from '../types';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  if (pos.row === undefined || pos.row === null || pos.col === undefined || pos.col === null ||
      pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const rawMoves = getRawMoves(board, pos);
  const legalMoves: Move[] = [];

  for (const move of rawMoves) {
    const clone = cloneBoard(board);
    clone[move.to.row][move.to.col] = clone[move.from.row][move.from.col];
    clone[move.from.row][move.from.col] = null;

    if (!isInCheck(clone, piece.color)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}