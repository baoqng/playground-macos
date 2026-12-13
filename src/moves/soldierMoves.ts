// bloom-deps:
import { BoardState, Position, Move, Piece } from '../types';
import { getCell, isInBounds } from '../boardUtils';

export function generateSoldierMoves(board: BoardState, pos: Position): Move[] {
  try {
    const piece: Piece | null = getCell(board, pos);

    if (piece === null || piece.type !== 'soldier') {
      return [];
    }

    const moves: Move[] = [];
    const color = piece.color;
    const { row, col } = pos;

    const potentialTargets: Position[] = [];

    if (color === 'red') {
      // Red advances by decreasing row (toward row 1)
      potentialTargets.push({ row: row - 1, col });

      // Crossed the river means row <= 5 for red
      if (row <= 5) {
        potentialTargets.push({ row, col: col - 1 });
        potentialTargets.push({ row, col: col + 1 });
      }
    } else {
      // Black advances by increasing row (toward row 10)
      potentialTargets.push({ row: row + 1, col });

      // Crossed the river means row >= 6 for black
      if (row >= 6) {
        potentialTargets.push({ row, col: col - 1 });
        potentialTargets.push({ row, col: col + 1 });
      }
    }

    for (const target of potentialTargets) {
      try {
        if (!isInBounds(target)) {
          continue;
        }

        const targetPiece: Piece | null = getCell(board, target);

        if (targetPiece !== null && targetPiece.color === color) {
          // Same color piece — cannot move here
          continue;
        }

        const move: Move = {
          from: pos,
          to: target,
          captured: targetPiece ?? undefined,
        };

        moves.push(move);
      } catch (targetError) {
        // If checking a specific target fails, skip it and continue
        console.error(
          `generateSoldierMoves: error checking target [${target.row}][${target.col}]:`,
          targetError
        );
        continue;
      }
    }

    return moves;
  } catch (error) {
    console.error(
      `generateSoldierMoves: error generating moves for position [${pos.row}][${pos.col}]:`,
      error
    );
    return [];
  }
}