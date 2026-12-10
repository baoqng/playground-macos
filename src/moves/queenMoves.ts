// bloom-deps:
import { Board, Color, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(
  board: Board,
  pos: { row: number; col: number },
  color: Color
): Move[] {
  let bishopMoves: Move[] = [];
  let rookMoves: Move[] = [];

  try {
    bishopMoves = getBishopMoves(board, pos, color);
  } catch (error) {
    throw new Error(
      `getQueenMoves: error getting bishop moves for queen at (${pos.row}, ${pos.col}): ${error instanceof Error ? error.message : String(error)}`
    );
  }

  try {
    rookMoves = getRookMoves(board, pos, color);
  } catch (error) {
    throw new Error(
      `getQueenMoves: error getting rook moves for queen at (${pos.row}, ${pos.col}): ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return [...bishopMoves, ...rookMoves];
}