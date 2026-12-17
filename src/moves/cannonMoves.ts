// bloom-deps:
import { BoardType, Position, Color, Move } from '../types';

export function getCannonMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null || pos === undefined) {
    return [];
  }

  const { row, col } = pos;

  if (
    board == null ||
    board[row] == null ||
    board[row][col] == null ||
    board[row][col]!.type !== 'cannon'
  ) {
    return [];
  }

  const moves: Move[] = [];

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [dr, dc] of directions) {
    let n = 1;
    let hasScreen = false;

    while (true) {
      const newRow = row + dr * n;
      const newCol = col + dc * n;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const cell = board[newRow][newCol];

      if (!hasScreen) {
        // Phase 1: before screen
        if (cell === null) {
          moves.push({ from: pos, to: { row: newRow, col: newCol } });
        } else {
          // First occupied cell becomes the screen; do NOT add move
          hasScreen = true;
        }
      } else {
        // Phase 2: after screen
        if (cell === null) {
          // Skip empty cells
        } else {
          // First occupied cell after screen
          if (cell.color !== color) {
            // Opponent piece: add capture move and stop
            moves.push({ from: pos, to: { row: newRow, col: newCol } });
          }
          // Same color or opponent: stop in both cases
          break;
        }
      }

      n++;
    }
  }

  return moves;
}