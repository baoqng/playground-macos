// bloom-deps:
import { BoardType, Position, Move } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getPseudoLegalMoves(board: BoardType, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    return [];
  }

  switch (piece.type) {
    case 'general':
      return getGeneralMoves(board, pos, piece.color);
    case 'advisor':
      return getAdvisorMoves(board, pos, piece.color);
    case 'elephant':
      return getElephantMoves(board, pos, piece.color);
    case 'horse':
      return getHorseMoves(board, pos, piece.color);
    case 'chariot':
      return getChariotMoves(board, pos, piece.color);
    case 'cannon':
      return getCannonMoves(board, pos, piece.color);
    case 'soldier':
      return getSoldierMoves(board, pos, piece.color);
    default:
      return [];
  }
}