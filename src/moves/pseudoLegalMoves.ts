// bloom-deps:
import { Piece, Move, Color } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getPseudoLegalMoves(board: (Piece | null)[][], row: number, col: number): Move[] {
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null) {
    return [];
  }

  const color: Color = piece.color;

  switch (piece.type) {
    case 'general':
      return getGeneralMoves(board, row, col, color);
    case 'advisor':
      return getAdvisorMoves(board, row, col, color);
    case 'elephant':
      return getElephantMoves(board, row, col, color);
    case 'horse':
      return getHorseMoves(board, row, col, color);
    case 'chariot':
      return getChariotMoves(board, row, col, color);
    case 'cannon':
      return getCannonMoves(board, row, col, color);
    case 'soldier':
      return getSoldierMoves(board, row, col, color);
    default:
      return [];
  }
}