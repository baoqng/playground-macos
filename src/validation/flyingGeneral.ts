// bloom-deps:
import { Board } from '../types';
import { getCell } from '../boardUtils';
import { Position } from '../types';

export function isFlyingGeneral(board: Board): boolean {
  try {
    let redGen: Position | null = null;
    let blackGen: Position | null = null;

    // Find red general in red palace: rows 1..3, cols 4..6
    try {
      for (let row = 1; row <= 3; row++) {
        for (let col = 4; col <= 6; col++) {
          try {
            const piece = getCell(board, { row, col });
            if (piece !== null && piece !== undefined) {
              if (piece.type === 'general' && piece.color === 'red') {
                redGen = { row, col };
              }
            }
          } catch (cellError) {
            // skip inaccessible cell
          }
        }
      }
    } catch (redSearchError) {
      return false;
    }

    // Find black general in black palace: rows 8..10, cols 4..6
    try {
      for (let row = 8; row <= 10; row++) {
        for (let col = 4; col <= 6; col++) {
          try {
            const piece = getCell(board, { row, col });
            if (piece !== null && piece !== undefined) {
              if (piece.type === 'general' && piece.color === 'black') {
                blackGen = { row, col };
              }
            }
          } catch (cellError) {
            // skip inaccessible cell
          }
        }
      }
    } catch (blackSearchError) {
      return false;
    }

    // If either general is not found, return false
    if (redGen === null || blackGen === null) {
      return false;
    }

    // If not on same column, no flying general
    if (redGen.col !== blackGen.col) {
      return false;
    }

    const col = redGen.col;

    // Scan rows between the two generals (redGen.row + 1 to blackGen.row - 1)
    try {
      for (let row = redGen.row + 1; row <= blackGen.row - 1; row++) {
        try {
          const piece = getCell(board, { row, col });
          if (piece !== null && piece !== undefined) {
            // Intervening piece found — no flying general violation
            return false;
          }
        } catch (cellError) {
          // If we can't read the cell, treat it as occupied to be safe
          return false;
        }
      }
    } catch (scanError) {
      return false;
    }

    // No intervening piece — flying general violation
    return true;
  } catch (error) {
    return false;
  }
}