// bloom-deps:
import { Piece, Position, Move } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getPseudoLegalMoves(board: (Piece | null)[][], pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  let destinations: Position[];

  switch (piece.type) {
    case 'general':
      destinations = getGeneralMoves(board, pos, piece.color);
      break;
    case 'advisor':
      destinations = getAdvisorMoves(board, pos, piece.color);
      break;
    case 'elephant':
      destinations = getElephantMoves(board, pos, piece.color);
      break;
    case 'horse':
      destinations = getHorseMoves(board, pos, piece.color);
      break;
    case 'chariot':
      destinations = getChariotMoves(board, pos, piece.color);
      break;
    case 'cannon':
      destinations = getCannonMoves(board, pos, piece.color);
      break;
    case 'soldier':
      destinations = getSoldierMoves(board, pos, piece.color);
      break;
    default:
      return [];
  }

  return destinations.map((dest) => {
    const target = board[dest.row][dest.col];
    if (target !== null) {
      const move: Move = { from: pos, to: dest, captured: target };
      return move;
    } else {
      const move: Move = { from: pos, to: dest };
      return move;
    }
  });
}