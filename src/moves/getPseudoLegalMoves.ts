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
  if (
    pos.row < 0 ||
    pos.row > 9 ||
    pos.col < 0 ||
    pos.col > 8
  ) {
    return [];
  }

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