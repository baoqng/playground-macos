// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { generateChariotMoves } from './generateChariotMoves';
import { generateHorseMoves } from './generateHorseMoves';
import { generateCannonMoves } from './generateCannonMoves';
import { generateElephantMoves } from './generateElephantMoves';
import { generateAdvisorMoves } from './generateAdvisorMoves';
import { generateGeneralMoves } from './generateGeneralMoves';
import { generateSoldierMoves } from './generateSoldierMoves';

export function generatePieceMoves(board: BoardState, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  switch (piece.type) {
    case 'chariot':
      return generateChariotMoves(board, pos);
    case 'horse':
      return generateHorseMoves(board, pos);
    case 'cannon':
      return generateCannonMoves(board, pos);
    case 'elephant':
      return generateElephantMoves(board, pos);
    case 'advisor':
      return generateAdvisorMoves(board, pos);
    case 'general':
      return generateGeneralMoves(board, pos);
    case 'soldier':
      return generateSoldierMoves(board, pos);
    default:
      return [];
  }
}