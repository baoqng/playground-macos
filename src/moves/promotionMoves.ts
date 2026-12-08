// bloom-deps:
import { BoardState, Position, Color, Move } from '../types';
import { getPawnMoves } from './pawnMoves';

export function getPromotionMoves(board: BoardState, pos: Position, color: Color): Move[] {
  if (!board || !Array.isArray(board) || board.length !== 8) {
    throw new Error('board is not a valid 8×8 array structure');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('board is not a valid 8×8 array structure');
    }
  }

  if (
    pos.row < 0 ||
    pos.row >= 8 ||
    pos.col < 0 ||
    pos.col >= 8
  ) {
    throw new Error('pos is out of bounds');
  }

  const promotionRow = color === Color.White ? 7 : 0;

  const allPawnMoves = getPawnMoves(board, pos, color);

  const promotionMoves: Move[] = allPawnMoves
    .filter((move: Move) => move.to.row === promotionRow)
    .map((move: Move) => ({
      ...move,
      isPromotion: true,
    }));

  return promotionMoves;
}