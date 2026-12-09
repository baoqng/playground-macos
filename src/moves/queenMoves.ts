// bloom-deps:
import { Piece, Square, Color, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(board: (Piece | null)[][], from: Square, color: Color): Move[] {
  const bishopMoves = getBishopMoves(board, from, color);
  const rookMoves = getRookMoves(board, from, color);
  return [...bishopMoves, ...rookMoves];
}