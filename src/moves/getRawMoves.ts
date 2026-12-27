// bloom-deps:
import { Move, Position, Piece } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getRawMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null) {
    return [];
  }

  switch (piece.type) {
    case 'general':
      return getGeneralMoves(board, pos);
    case 'advisor':
      return getAdvisorMoves(board, pos);
    case 'elephant':
      return getElephantMoves(board, pos);
    case 'horse':
      return getHorseMoves(board, pos);
    case 'chariot':
      return getChariotMoves(board, pos);
    case 'cannon':
      return getCannonMoves(board, pos);
    case 'soldier':
      return getSoldierMoves(board, pos);
    default:
      return [];
  }
}