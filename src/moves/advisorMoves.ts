import { Piece, Position, Color } from '../types';

export function getAdvisorMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Position[] {
  // Validate board structure
  if (!board || !Array.isArray(board) || board.length !== 10) return [];
  for (let r = 0; r < 10; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 9) return [];
  }

  // Validate color
  if (color !== 'red' && color !== 'black') return [];

  // Validate pos bounds (NaN-safe: NaN comparisons return false, so we check with Number.isFinite)
  if (
    !Number.isFinite(pos.row) || !Number.isFinite(pos.col) ||
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) return [];

  // Palace bounds per color
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // Canonical diagonal offsets
  const offsets: [number, number][] = [[-1, -1], [-1, +1], [+1, -1], [+1, +1]];

  const result: Position[] = [];

  for (const [dR, dC] of offsets) {
    const destRow = pos.row + dR;
    const destCol = pos.col + dC;

    // Must be within board bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) continue;

    // Must be within palace
    if (
      destRow < palaceRowMin || destRow > palaceRowMax ||
      destCol < palaceColMin || destCol > palaceColMax
    ) continue;

    // Capture constraint: destination must be empty or occupied by opponent
    const target = board[destRow][destCol];
    if (target !== null && target.color === color) continue;

    result.push({ row: destRow, col: destCol });
  }

  return result;
}