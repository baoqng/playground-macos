// bloom-deps:
import { BoardState, Move, Position } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(board: BoardState, position: Position): Move[] {
  try {
    const diagonalMoves = getBishopMoves(board, position);
    const straightMoves = getRookMoves(board, position);
    return [...diagonalMoves, ...straightMoves];
  } catch (error) {
    console.error('Error generating queen moves:', error);
    return [];
  }
}