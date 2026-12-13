import { Board, Position, Color, Move } from '../types';
import { getCell } from '../boardUtils';

export function generateCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    const { row, col } = pos;

    if (row < 1 || row > 10 || col < 1 || col > 9) {
      return [];
    }

    let piece: any;
    try {
      piece = getCell(board, pos);
    } catch (err) {
      // fallback: try direct board access with 0-based indexing
      try {
        piece = board[row - 1]?.[col - 1] ?? null;
      } catch (err2) {
        return [];
      }
    }

    // If getCell returned null, also try direct board access
    if (piece === null || piece === undefined) {
      try {
        piece = board[row - 1]?.[col - 1] ?? null;
      } catch (err) {
        // ignore
      }
    }

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'cannon' || piece.color !== color) {
      return [];
    }

    const moves: Move[] = [];

    function getCellSafe(b: Board, p: Position): any {
      let result: any = null;
      try {
        result = getCell(b, p);
      } catch (err) {
        result = null;
      }
      // If getCell returns null, try direct access
      if (result === null || result === undefined) {
        try {
          result = b[p.row - 1]?.[p.col - 1] ?? null;
        } catch (err) {
          result = null;
        }
      }
      return result;
    }

    const directions: Array<{ dRow: number; dCol: number; steps: number }> = [
      { dRow: 1, dCol: 0, steps: 10 - row },
      { dRow: -1, dCol: 0, steps: row - 1 },
      { dRow: 0, dCol: 1, steps: 9 - col },
      { dRow: 0, dCol: -1, steps: col - 1 },
    ];

    for (const { dRow, dCol, steps } of directions) {
      try {
        let hasScreen = false;

        for (let n = 1; n <= steps; n++) {
          const toRow = row + dRow * n;
          const toCol = col + dCol * n;
          const toPos: Position = { row: toRow, col: toCol };

          const cellPiece = getCellSafe(board, toPos);

          if (!hasScreen) {
            if (cellPiece === null || cellPiece === undefined) {
              moves.push({
                from: { row, col },
                to: toPos,
                captured: undefined,
              });
            } else {
              hasScreen = true;
            }
          } else {
            if (cellPiece === null || cellPiece === undefined) {
              continue;
            } else {
              if (cellPiece.color !== color) {
                moves.push({
                  from: { row, col },
                  to: toPos,
                  captured: cellPiece,
                });
              }
              break;
            }
          }
        }
      } catch (err) {
        continue;
      }
    }

    return moves;
  } catch (err) {
    return [];
  }
}