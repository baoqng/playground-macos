// bloom-deps:
import { Board, Color, Move } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getAllPseudoLegalMoves(board: Board, color: Color): Move[] {
  if (color !== 'red' && color !== 'black') {
    return [];
  }

  const moves: Move[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece === null || piece.color !== color) {
        continue;
      }

      const pos = { row, col };

      switch (piece.type) {
        case 'general':
          moves.push(...getGeneralMoves(board, pos));
          break;
        case 'advisor':
          moves.push(...getAdvisorMoves(board, pos));
          break;
        case 'elephant':
          moves.push(...getElephantMoves(board, pos));
          break;
        case 'horse':
          moves.push(...getHorseMoves(board, pos));
          break;
        case 'chariot':
          moves.push(...getChariotMoves(board, pos));
          break;
        case 'cannon':
          moves.push(...getCannonMoves(board, pos));
          break;
        case 'soldier':
          moves.push(...getSoldierMoves(board, pos));
          break;
      }
    }
  }

  return moves;
}