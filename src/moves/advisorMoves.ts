// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { getCell } from '../boardUtils';
import { isInPalace } from '../validation/isInPalace';

export function generateAdvisorMoves(board: BoardState, pos: Position): Move[] {
  let piece;
  try {
    piece = getCell(board, pos);
  } catch (err) {
    return [];
  }

  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.type !== 'advisor') {
    return [];
  }

  const { row, col } = pos;
  const diagonalOffsets = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of diagonalOffsets) {
    const target: Position = { row: row + dr, col: col + dc };

    let inPalace: boolean;
    try {
      inPalace = isInPalace(target, piece.color);
    } catch (err) {
      continue;
    }

    if (!inPalace) {
      continue;
    }

    let targetCell;
    try {
      targetCell = getCell(board, target);
    } catch (err) {
      continue;
    }

    if (targetCell !== null && targetCell !== undefined && targetCell.color === piece.color) {
      continue;
    }

    const move: Move = {
      from: pos,
      to: target,
      captured: (targetCell !== null && targetCell !== undefined) ? targetCell : undefined,
    };

    moves.push(move);
  }

  return moves;
}