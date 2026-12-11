// bloom-deps:
import { Board, Position, PieceType } from '../types';
import { getGeneralMoves } from './getGeneralMoves';
import { getAdvisorMoves } from './getAdvisorMoves';
import { getElephantMoves } from './getElephantMoves';
import { getHorseMoves } from './getHorseMoves';
import { getChariotMoves } from './getChariotMoves';
import { getCannonMoves } from './getCannonMoves';
import { getSoldierMoves } from './getSoldierMoves';

export function getRawMoves(board: Board, pos: Position): Position[] {
  try {
    if (
      pos.row < 0 ||
      pos.row > 9 ||
      pos.col < 0 ||
      pos.col > 8
    ) {
      return [];
    }

    const piece = board[pos.row][pos.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    switch (piece.type) {
      case PieceType.GENERAL:
        try {
          return getGeneralMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getGeneralMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case PieceType.ADVISOR:
        try {
          return getAdvisorMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getAdvisorMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case PieceType.ELEPHANT:
        try {
          return getElephantMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getElephantMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case PieceType.HORSE:
        try {
          return getHorseMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getHorseMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case PieceType.CHARIOT:
        try {
          return getChariotMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getChariotMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case PieceType.CANNON:
        try {
          return getCannonMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getCannonMoves at (${pos.row},${pos.col}): ${err}`);
        }

      case PieceType.SOLDIER:
        try {
          return getSoldierMoves(board, pos);
        } catch (err) {
          throw new Error(`getRawMoves: error calling getSoldierMoves at (${pos.row},${pos.col}): ${err}`);
        }

      default:
        return [];
    }
  } catch (err) {
    throw new Error(`getRawMoves: unexpected error for pos (${pos.row},${pos.col}): ${err}`);
  }
}