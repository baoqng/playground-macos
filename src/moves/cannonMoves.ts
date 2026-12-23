// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getCannonMoves(board: Board, pos: Position | null | undefined, color: Color): Move[] {
  if (pos == null) return [];
  if (!isInBounds(pos)) return [];

  const piece = board[pos.row][pos.col];
  if (piece == null) return [];
  if (piece.type !== 'cannon') return [];
  if (piece.color !== color) return [];

  const moves: Move[] = [];
  const directions: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (const [dR, dC] of directions) {
    let screenFound = false;
    let n = 1;

    // Non-capture phase: scan until we hit an occupied cell or go out of bounds
    while (true) {
      const nextRow = pos.row + dR * n;
      const nextCol = pos.col + dC * n;
      const nextPos = { row: nextRow, col: nextCol };

      if (!isInBounds(nextPos)) break;

      const cell = board[nextRow][nextCol];
      if (cell === null) {
        moves.push({ from: pos, to: { row: nextRow, col: nextCol } });
        n++;
      } else {
        // Found the screen piece
        screenFound = true;
        n++;
        break;
      }
    }

    // Capture phase: continue scanning after the screen piece
    if (screenFound) {
      while (true) {
        const captureRow = pos.row + dR * n;
        const captureCol = pos.col + dC * n;
        const capturePos = { row: captureRow, col: captureCol };

        if (!isInBounds(capturePos)) break;

        const cell = board[captureRow][captureCol];
        if (cell === null) {
          n++;
          continue;
        }

        // First occupied cell after the screen
        if (cell.color !== color) {
          // Opponent piece — valid capture
          moves.push({ from: pos, to: { row: captureRow, col: captureCol } });
        }
        // Whether friendly or opponent, stop scanning after first occupied cell
        break;
      }
    }
  }

  return moves;
}