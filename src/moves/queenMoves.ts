// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(board: (Piece | null)[][], pos: Position, color: Color): Move[] {
  if (!board || board.length !== 8 || board.some(row => !row || row.length !== 8)) {
    throw new Error('Board dimensions must be 8×8');
  }

  if (pos.row < 0 || pos.row > 7 || pos.col < 0 || pos.col > 7) {
    throw new Error('Position row and col must be within [0, 7]');
  }

  const diagonalMoves = getBishopMoves(board, pos, color);
  const orthogonalMoves = getRookMoves(board, pos, color);

  return [...diagonalMoves, ...orthogonalMoves];
}