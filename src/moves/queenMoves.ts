// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(board: Board, position: Position, color: Color): Move[] {
  const diagonalMoves = getBishopMoves(board, position, color);
  const orthogonalMoves = getRookMoves(board, position, color);
  return [...diagonalMoves, ...orthogonalMoves];
}