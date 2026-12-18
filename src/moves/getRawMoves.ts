// bloom-deps:
import { Board, Position, Move } from '../types';
import { getGeneralMoves } from './getGeneralMoves';
import { getAdvisorMoves } from './getAdvisorMoves';
import { getElephantMoves } from './getElephantMoves';
import { getHorseMoves } from './getHorseMoves';
import { getChariotMoves } from './getChariotMoves';
import { getCannonMoves } from './getCannonMoves';
import { getSoldierMoves } from './getSoldierMoves';

export function getRawMoves(board: Board, pos: Position): Move[] {
  if (
    pos.row < 0 ||
    pos.row > 9 ||
    pos.col < 0 ||
    pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];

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