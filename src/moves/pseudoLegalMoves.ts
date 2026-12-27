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

  if (piece.type === 'general') {
    return getGeneralMoves(board, pos);
  } else if (piece.type === 'advisor') {
    return getAdvisorMoves(board, pos);
  } else if (piece.type === 'elephant') {
    return getElephantMoves(board, pos);
  } else if (piece.type === 'horse') {
    return getHorseMoves(board, pos);
  } else if (piece.type === 'chariot') {
    return getChariotMoves(board, pos);
  } else if (piece.type === 'cannon') {
    return getCannonMoves(board, pos);
  } else if (piece.type === 'soldier') {
    return getSoldierMoves(board, pos);
  } else {
    return [];
  }
}