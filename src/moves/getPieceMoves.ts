// bloom-deps:
import { Board, Position } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getPieceMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  switch (piece.type) {
    case 'General':
      return getGeneralMoves(board, pos);
    case 'Advisor':
      return getAdvisorMoves(board, pos);
    case 'Elephant':
      return getElephantMoves(board, pos);
    case 'Horse':
      return getHorseMoves(board, pos);
    case 'Chariot':
      return getChariotMoves(board, pos);
    case 'Cannon':
      return getCannonMoves(board, pos);
    case 'Soldier':
      return getSoldierMoves(board, pos);
    default:
      return [];
  }
}