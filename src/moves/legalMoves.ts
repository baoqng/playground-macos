import { BoardGrid, Position, Color, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isFlyingGeneral } from '../detection/flyingGeneral';

export function getLegalMoves(board: BoardGrid, pos: Position, activeColor: Color): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  if (piece.color !== activeColor) {
    return [];
  }

  const pseudoMoves: Position[] = getPseudoLegalMoves(board, pos);

  const legalMoves: Move[] = [];

  for (const candidatePos of pseudoMoves) {
    const move: Move = { from: pos, to: candidatePos };

    let newBoard: BoardGrid;
    try {
      newBoard = applyMove(board, move);
    } catch (err) {
      throw new Error(`applyMove failed for move from (${pos.row},${pos.col}) to (${candidatePos.row},${candidatePos.col}): ${err}`);
    }

    let inCheck: boolean;
    try {
      inCheck = isInCheck(newBoard, activeColor);
    } catch (err) {
      throw new Error(`isInCheck failed after move from (${pos.row},${pos.col}) to (${candidatePos.row},${candidatePos.col}): ${err}`);
    }

    if (inCheck) {
      continue;
    }

    let flyingGeneral: boolean;
    try {
      flyingGeneral = isFlyingGeneral(newBoard);
    } catch (err) {
      throw new Error(`isFlyingGeneral failed after move from (${pos.row},${pos.col}) to (${candidatePos.row},${candidatePos.col}): ${err}`);
    }

    if (flyingGeneral) {
      continue;
    }

    legalMoves.push(move);
  }

  return legalMoves;
}