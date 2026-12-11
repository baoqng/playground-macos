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
  try {
    if (
      pos.row < 0 ||
      pos.row > 9 ||
      pos.col < 0 ||
      pos.col > 8
    ) {
      return [];
    }

    let piece: ReturnType<typeof board[0][0]>;
    try {
      piece = board[pos.row][pos.col];
    } catch (err) {
      return [];
    }

    if (piece === null || piece === undefined) {
      return [];
    }

    try {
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
    } catch (err) {
      const context = `getPseudoLegalMoves: error dispatching move generator for piece type "${piece.type}" at [${pos.row}][${pos.col}]`;
      throw new Error(context + (err instanceof Error ? `: ${err.message}` : ''));
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getPseudoLegalMoves:')) {
      throw err;
    }
    throw new Error(
      `getPseudoLegalMoves: unexpected error at [${pos.row}][${pos.col}]` +
        (err instanceof Error ? `: ${err.message}` : '')
    );
  }
}