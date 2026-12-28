// bloom-deps:
import { Board, Position, Move } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getPseudoLegalMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  const color = piece.color;

  switch (piece.type) {
    case 'general':
      return getGeneralMoves(board, pos, color);
    case 'advisor':
      return getAdvisorMoves(board, pos, color);
    case 'elephant':
      return getElephantMoves(board, pos, color);
    case 'horse':
      return getHorseMoves(board, pos, color);
    case 'chariot':
      return getChariotMoves(board, pos, color);
    case 'cannon':
      return getCannonMoves(board, pos, color);
    case 'soldier':
      return getSoldierMoves(board, pos, color);
    default:
      return [];
  }
}