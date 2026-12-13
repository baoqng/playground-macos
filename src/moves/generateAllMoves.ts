// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { generateChariotMoves } from './chariotMoves';
import { generateHorseMoves } from './horseMoves';
import { generateCannonMoves } from './cannonMoves';
import { generateElephantMoves } from './elephantMoves';
import { generateAdvisorMoves } from './advisorMoves';
import { generateGeneralMoves } from './generalMoves';
import { generateSoldierMoves } from './soldierMoves';

export function generateAllMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row][pos.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    switch (piece.type) {
      case 'chariot':
        try {
          return generateChariotMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateChariotMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case 'horse':
        try {
          return generateHorseMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateHorseMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case 'cannon':
        try {
          return generateCannonMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateCannonMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case 'elephant':
        try {
          return generateElephantMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateElephantMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case 'advisor':
        try {
          return generateAdvisorMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateAdvisorMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case 'general':
        try {
          return generateGeneralMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateGeneralMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case 'soldier':
        try {
          return generateSoldierMoves(board, pos);
        } catch (err) {
          throw new Error(`generateAllMoves: error in generateSoldierMoves at (${pos.row},${pos.col}): ${err}`);
        }

      default: {
        const exhaustiveCheck: never = piece.type;
        throw new Error(`generateAllMoves: unknown piece type "${exhaustiveCheck}" at (${pos.row},${pos.col})`);
      }
    }
  } catch (err) {
    throw new Error(`generateAllMoves: unexpected error at pos (${pos.row},${pos.col}): ${err}`);
  }
}