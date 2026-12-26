// bloom-deps:
import { Board, Position, Move } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import * as horseMoves from './horseMoves';
import * as chariotMoves from './chariotMoves';
import * as cannonMoves from './cannonMoves';
import * as soldierMoves from './soldierMoves';

export function getPseudoLegalMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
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
      return horseMoves.getHorseMoves(board, pos);
    case 'chariot':
      return chariotMoves.getChariotMoves(board, pos);
    case 'cannon':
      return cannonMoves.getCannonMoves(board, pos);
    case 'soldier':
      return soldierMoves.getSoldierMoves(board, pos);
    default:
      return [];
  }
}