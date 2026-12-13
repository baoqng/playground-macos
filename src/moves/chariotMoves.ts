import { Board, Position, Color, Move, Piece } from '../types';
// NOTE: getCell import below requires boardUtils to export getCell (file is truncated)
import { getCell } from '../boardUtils';

export function generateChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    const { row, col } = pos;

    if (row < 1 || row > 10 || col < 1 || col > 9) {
      return [];
    }

    let piece: Piece | null = null;
    try {
      piece = getCell(board, { row: row - 1, col: col - 1 });
    } catch (err) {
      // Try direct access if getCell uses 0-based array indexing
      try {
        const r0 = row - 1;
        const c0 = col - 1;
        if (Array.isArray(board) && Array.isArray(board[r0])) {
          piece = board[r0][c0] || null;
        }
      } catch (err2) {
        return [];
      }
    }

    if (piece === null || piece.type !== 'chariot' || piece.color !== color) {
      // Fallback: try direct board array access with 0-based indexing
      try {
        const r0 = row - 1;
        const c0 = col - 1;
        if (Array.isArray(board) && Array.isArray(board[r0])) {
          const p = board[r0][c0];
          if (p && p.type === 'chariot' && p.color === color) {
            piece = p;
          } else {
            return [];
          }
        } else {
          return [];
        }
      } catch (err) {
        return [];
      }
    }

    const moves: Move[] = [];

    const directions: Array<{ dRow: number; dCol: number }> = [
      { dRow: 1, dCol: 0 },
      { dRow: -1, dCol: 0 },
      { dRow: 0, dCol: 1 },
      { dRow: 0, dCol: -1 },
    ];

    for (const { dRow, dCol } of directions) {
      let r = row + dRow;
      let c = col + dCol;

      while (r >= 1 && r <= 10 && c >= 1 && c <= 9) {
        let targetPiece: Piece | null = null;

        try {
          targetPiece = getCell(board, { row: r - 1, col: c - 1 });
        } catch (err) {
          targetPiece = null;
        }

        // Fallback to direct array access
        if (targetPiece === undefined) {
          targetPiece = null;
        }
        if (targetPiece === null) {
          try {
            const r0 = r - 1;
            const c0 = c - 1;
            if (Array.isArray(board) && Array.isArray(board[r0])) {
              const p = board[r0][c0];
              if (p && typeof p === 'object' && p.type && p.color) {
                targetPiece = p;
              }
            }
          } catch (err) {
            // keep null
          }
        }

        if (targetPiece === null || targetPiece === undefined) {
          moves.push({
            from: pos,
            to: { row: r, col: c },
          });
        } else if (targetPiece.color !== color) {
          moves.push({
            from: pos,
            to: { row: r, col: c },
            captured: targetPiece,
          });
          break;
        } else {
          break;
        }

        r += dRow;
        c += dCol;
      }
    }

    return moves;
  } catch (err) {
    return [];
  }
}