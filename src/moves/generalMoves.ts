// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { isInPalace } from '../validation/isInPalace';

export function generateGeneralMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row]?.[pos.col];
    if (piece === null || piece === undefined) {
      return [];
    }

    const color = piece.color;

    const directions: Position[] = [
      { row: pos.row - 1, col: pos.col },
      { row: pos.row + 1, col: pos.col },
      { row: pos.row, col: pos.col - 1 },
      { row: pos.row, col: pos.col + 1 },
    ];

    const moves: Move[] = [];

    for (const target of directions) {
      try {
        if (!isInPalace(target, color)) {
          continue;
        }

        const targetCell = board[target.row]?.[target.col];

        if (targetCell === undefined) {
          continue;
        }

        if (targetCell !== null && targetCell.color === color) {
          continue;
        }

        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: target.row, col: target.col } });
      } catch (err) {
        const context = `generateGeneralMoves: error processing target [${target.row}][${target.col}]`;
        throw new Error(`${context}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return moves;
  } catch (err) {
    const context = `generateGeneralMoves: error generating moves for position [${pos.row}][${pos.col}]`;
    throw new Error(`${context}: ${err instanceof Error ? err.message : String(err)}`);
  }
}