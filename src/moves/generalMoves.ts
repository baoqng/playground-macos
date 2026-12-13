// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { getCell } from '../boardUtils';
import { isInPalace } from '../validation/positionChecks';

export function generateGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    const { row, col } = pos;

    // Validate bounds
    if (row < 1 || row > 10 || col < 1 || col > 9) {
      return [];
    }

    // Validate that the cell contains a general of matching color
    let piece;
    try {
      piece = getCell(board, pos);
    } catch (err) {
      return [];
    }

    if (!piece || piece.type !== 'general' || piece.color !== color) {
      return [];
    }

    const moves: Move[] = [];

    // Orthogonal offsets: up, down, right, left
    const offsets: [number, number][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    for (const [dr, dc] of offsets) {
      try {
        const dest: Position = { row: row + dr, col: col + dc };

        if (!isInPalace(dest, color)) {
          continue;
        }

        let destCell;
        try {
          destCell = getCell(board, dest);
        } catch (err) {
          continue;
        }

        if (destCell === null) {
          // Empty cell
          moves.push({
            from: { row, col },
            to: dest,
            captured: undefined,
          });
        } else if (destCell.color !== color) {
          // Enemy piece
          moves.push({
            from: { row, col },
            to: dest,
            captured: destCell,
          });
        }
        // Friendly piece — skip
      } catch (err) {
        // Skip this offset on error
        continue;
      }
    }

    // Flying General capture
    try {
      if (color === 'red') {
        // Scan upward from row+1 to row 10
        for (let r = row + 1; r <= 10; r++) {
          try {
            const scanPos: Position = { row: r, col };
            let scanCell;
            try {
              scanCell = getCell(board, scanPos);
            } catch (err) {
              break;
            }

            if (scanCell !== null) {
              // First piece encountered
              if (scanCell.type === 'general' && scanCell.color !== color) {
                // Opposing general — flying general capture
                moves.push({
                  from: { row, col },
                  to: scanPos,
                  captured: scanCell,
                });
              }
              // Whether it's the opposing general or any other piece, stop scanning
              break;
            }
          } catch (err) {
            break;
          }
        }
      } else {
        // color === 'black'
        // Scan downward from row-1 to row 1
        for (let r = row - 1; r >= 1; r--) {
          try {
            const scanPos: Position = { row: r, col };
            let scanCell;
            try {
              scanCell = getCell(board, scanPos);
            } catch (err) {
              break;
            }

            if (scanCell !== null) {
              // First piece encountered
              if (scanCell.type === 'general' && scanCell.color !== color) {
                // Opposing general — flying general capture
                moves.push({
                  from: { row, col },
                  to: scanPos,
                  captured: scanCell,
                });
              }
              // Whether it's the opposing general or any other piece, stop scanning
              break;
            }
          } catch (err) {
            break;
          }
        }
      }
    } catch (err) {
      // Flying general scan failed; return moves collected so far
    }

    return moves;
  } catch (err) {
    return [];
  }
}