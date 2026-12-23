// bloom-deps:
import { Board, Position, Move } from '../types';
import { getAllPieceMoves } from './getAllPieceMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { areGeneralsFacing } from '../detection/areGeneralsFacing';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const candidates = getAllPieceMoves(board, pos);

  return candidates.filter((move) => {
    const newBoard = applyMove(board, move);
    if (isInCheck(newBoard, piece.color)) {
      return false;
    }
    if (areGeneralsFacing(newBoard)) {
      return false;
    }
    return true;
  });
}