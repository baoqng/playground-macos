// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { getCell } from '../boardUtils';
import { isInPalace } from '../validation/isInPalace';

export function generateGeneralMoves(board: BoardState, pos: Position): Move[] {
  try {
    const piece = getCell(board, pos);

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'general') {
      return [];
    }

    const moves: Move[] = [];

    const deltas: Array<{ dRow: number; dCol: number }> = [
      { dRow: -1, dCol: 0 },
      { dRow: 1, dCol: 0 },
      { dRow: 0, dCol: -1 },
      { dRow: 0, dCol: 1 },
    ];

    for (const { dRow, dCol } of deltas) {
      try {
        const target: Position = {
          row: pos.row + dRow,
          col: pos.col + dCol,
        };

        if (!isInPalace(target, piece.color)) {
          continue;
        }

        const targetCell = getCell(board, target);

        if (targetCell !== null && targetCell !== undefined && targetCell.color === piece.color) {
          continue;
        }

        const move: Move = {
          from: { row: pos.row, col: pos.col },
          to: { row: target.row, col: target.col },
          captured: targetCell ?? undefined,
        };

        moves.push(move);
      } catch (innerError) {
        console.error(
          `generateGeneralMoves: error processing delta (${dRow}, ${dCol}) from pos (${pos.row}, ${pos.col}):`,
          innerError
        );
      }
    }

    return moves;
  } catch (error) {
    console.error(
      `generateGeneralMoves: error generating moves for pos (${pos.row}, ${pos.col}):`,
      error
    );
    return [];
  }
}