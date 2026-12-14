// bloom-deps:
import { Board, Position, Move, PieceType } from '../types';
import { generateChariotMoves } from './generateChariotMoves';
import { generateHorseMoves } from './generateHorseMoves';
import { generateCannonMoves } from './generateCannonMoves';
import { generateElephantMoves } from './generateElephantMoves';
import { generateAdvisorMoves } from './generateAdvisorMoves';
import { generateGeneralMoves } from './generateGeneralMoves';
import { generateSoldierMoves } from './generateSoldierMoves';

export function generatePieceMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    return [];
  }

  switch (piece.type) {
    case PieceType.CHARIOT:
      return generateChariotMoves(board, pos);
    case PieceType.HORSE:
      return generateHorseMoves(board, pos);
    case PieceType.CANNON:
      return generateCannonMoves(board, pos);
    case PieceType.ELEPHANT:
      return generateElephantMoves(board, pos);
    case PieceType.ADVISOR:
      return generateAdvisorMoves(board, pos);
    case PieceType.GENERAL:
      return generateGeneralMoves(board, pos);
    case PieceType.SOLDIER:
      return generateSoldierMoves(board, pos);
    default:
      return [];
  }
}