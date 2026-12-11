// bloom-deps:
import { Board, Position, PieceType } from '../types';

export function getHorseMoves(board: Board, pos: Position): Position[] {
  try {
    const { row, col } = pos;

    // Validate position is on board
    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    // Check the piece at the given position
    const piece = board[row]?.[col];
    if (piece === null || piece === undefined || piece.type !== PieceType.HORSE) {
      return [];
    }

    const horseColor = piece.color;
    const results: Position[] = [];

    // Define the four legs and their associated targets
    const legAndTargets: Array<{ leg: Position; targets: [Position, Position] }> = [
      {
        leg: { row: row - 1, col },
        targets: [
          { row: row - 2, col: col - 1 },
          { row: row - 2, col: col + 1 },
        ],
      },
      {
        leg: { row: row + 1, col },
        targets: [
          { row: row + 2, col: col - 1 },
          { row: row + 2, col: col + 1 },
        ],
      },
      {
        leg: { row, col: col - 1 },
        targets: [
          { row: row - 1, col: col - 2 },
          { row: row + 1, col: col - 2 },
        ],
      },
      {
        leg: { row, col: col + 1 },
        targets: [
          { row: row - 1, col: col + 2 },
          { row: row + 1, col: col + 2 },
        ],
      },
    ];

    for (const { leg, targets } of legAndTargets) {
      try {
        // Check if leg is on the board
        if (leg.row < 0 || leg.row > 9 || leg.col < 0 || leg.col > 8) {
          continue;
        }

        // Check if leg cell is empty (null means free)
        const legCell = board[leg.row]?.[leg.col];
        if (legCell !== null && legCell !== undefined) {
          // Hobbled — skip both targets in this direction
          continue;
        }

        // Check each target
        for (const target of targets) {
          try {
            // Check if target is on the board
            if (target.row < 0 || target.row > 9 || target.col < 0 || target.col > 8) {
              continue;
            }

            const targetCell = board[target.row]?.[target.col];

            // Target is empty — allowed
            if (targetCell === null || targetCell === undefined) {
              results.push({ row: target.row, col: target.col });
              continue;
            }

            // Target has an enemy piece — allowed (capture)
            if (targetCell.color !== horseColor) {
              results.push({ row: target.row, col: target.col });
            }
            // Target has friendly piece — blocked, skip
          } catch (targetError) {
            // Skip this target on unexpected error
            continue;
          }
        }
      } catch (legError) {
        // Skip this leg direction on unexpected error
        continue;
      }
    }

    return results;
  } catch (error) {
    // Surface error with context rather than swallowing
    throw new Error(
      `getHorseMoves failed for position (${pos?.row}, ${pos?.col}): ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}