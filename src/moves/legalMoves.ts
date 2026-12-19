// bloom-deps:
import { Piece, Color, Position, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(
  board: (Piece | null)[][],
  activeColor: Color,
  pos: Position
): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.color !== activeColor) {
    return [];
  }

  let destinations: Position[];
  try {
    destinations = getPseudoLegalMoves(board, pos);
  } catch (err) {
    throw new Error(`getLegalMoves: getPseudoLegalMoves failed for pos (${pos.row},${pos.col}): ${err}`);
  }

  if (!destinations || destinations.length === 0) {
    return [];
  }

  const legalMoves: Move[] = [];

  for (const destination of destinations) {
    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: destination.row, col: destination.col },
    };

    let newBoard: (Piece | null)[][];
    try {
      newBoard = applyMove(board, move);
    } catch (err) {
      throw new Error(`getLegalMoves: applyMove failed for move from (${pos.row},${pos.col}) to (${destination.row},${destination.col}): ${err}`);
    }

    let inCheck: boolean;
    try {
      inCheck = isInCheck(newBoard, activeColor);
    } catch (err) {
      throw new Error(`getLegalMoves: isInCheck failed after move from (${pos.row},${pos.col}) to (${destination.row},${destination.col}): ${err}`);
    }

    if (!inCheck) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}