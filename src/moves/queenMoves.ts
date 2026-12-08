// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(
  board: (Piece | null)[][],
  position: Position,
  color: Color
): Move[] {
  if (board === null || board === undefined) {
    throw new Error('board is null or undefined');
  }
  if (position === null || position === undefined) {
    throw new Error('position is null or undefined');
  }
  if (board.length === 0 || board[0] === undefined || board[0].length === 0) {
    throw new Error('board dimensions are empty or not rectangular');
  }
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    if (!board[r] || board[r].length !== cols) {
      throw new Error('board dimensions are not rectangular');
    }
  }
  if (position.row < 0 || position.row >= rows || position.col < 0 || position.col >= cols) {
    throw new Error('position.row or position.col are out of board bounds');
  }

  const bishopMoves = getBishopMoves(board, position, color);
  const rookMoves = getRookMoves(board, position, color);

  return [...bishopMoves, ...rookMoves];
}