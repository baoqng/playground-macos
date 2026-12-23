// bloom-deps:
import { Board, Position, Move } from '../types';
import { getGeneralMoves } from './generalMoves';
import { getAdvisorMoves } from './advisorMoves';
import { getElephantMoves } from './elephantMoves';
import { getHorseMoves } from './horseMoves';
import { getChariotMoves } from './chariotMoves';
import { getCannonMoves } from './cannonMoves';
import { getSoldierMoves } from './soldierMoves';

export function getAllPieceMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null) {
    return [];
  }

  let destinations: Position[];

  switch (piece.type) {
    case 'general':
      destinations = getGeneralMoves(board, pos);
      break;
    case 'advisor':
      destinations = getAdvisorMoves(board, pos);
      break;
    case 'elephant':
      destinations = getElephantMoves(board, pos);
      break;
    case 'horse':
      destinations = getHorseMoves(board, pos);
      break;
    case 'chariot':
      destinations = getChariotMoves(board, pos);
      break;
    case 'cannon':
      destinations = getCannonMoves(board, pos);
      break;
    case 'soldier':
      destinations = getSoldierMoves(board, pos);
      break;
    default:
      destinations = [];
      break;
  }

  return destinations.map((destPos) => {
    const target = board[destPos.row][destPos.col];
    const move: Move = {
      from: pos,
      to: destPos,
      captured: target ?? undefined,
    };
    return move;
  });
}