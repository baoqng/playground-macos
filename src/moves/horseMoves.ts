// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position | null, color: Color): Move[] {
  if (pos === null) return [];

  if (
    !board ||
    board.length !== 10 ||
    board.some(row => !row || row.length !== 9)
  ) return [];

  if (color !== 'red' && color !== 'black') return [];

  const { row: r, col: c } = pos;

  if (r < 0 || r > 9 || c < 0 || c > 8) return [];

  const piece = board[r][c];
  if (!piece) return [];
  if (piece.type !== 'horse') return [];
  if (piece.color !== color) return [];

  // Each entry: [destRowOffset, destColOffset, legRowOffset, legColOffset]
  const candidates: [number, number, number, number][] = [
    [-2, -1, -1, 0],
    [-2, +1, -1, 0],
    [+2, -1, +1, 0],
    [+2, +1, +1, 0],
    [-1, -2,  0, -1],
    [-1, +2,  0, +1],
    [+1, -2,  0, -1],
    [+1, +2,  0, +1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc, lr, lc] of candidates) {
    const destRow = r + dr;
    const destCol = c + dc;
    const legRow = r + lr;
    const legCol = c + lc;

    // Check destination in bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) continue;

    // Check leg is in bounds (should always be if dest is in bounds, but be safe)
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) continue;

    // Check leg is not blocked
    if (board[legRow][legCol] !== null) continue;

    // Check destination is not occupied by same color
    const destPiece = board[destRow][destCol];
    if (destPiece && destPiece.color === color) continue;

    moves.push({
      from: { row: r, col: c },
      to: { row: destRow, col: destCol },
    });
  }

  return moves;
}