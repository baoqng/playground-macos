// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(board: (Piece | null)[][], pos: Position, color: Color): Move[] {
  const diagonalMoves = getBishopMoves(board, pos, color);
  const orthogonalMoves = getRookMoves(board, pos, color);
  return [...diagonalMoves, ...orthogonalMoves];
}