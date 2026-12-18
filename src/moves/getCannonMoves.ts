// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  // Validate preconditions per postcondition: if preconditions are violated, return []
  if (!board || !pos) return [];
  if (
    pos.row === undefined || pos.col === undefined ||
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) return [];

  const piece = board[pos.row][pos.col];
  if (piece === null || piece === undefined) return [];
  if (piece.type !== 'cannon') return [];

  const moves: Move[] = [];
  const deltas: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (const [dR, dC] of deltas) {
    let N = 1;
    let hasScreen = false;

    while (true) {
      const targetRow = pos.row + N * dR;
      const targetCol = pos.col + N * dC;

      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        break;
      }

      const target = board[targetRow][targetCol];

      if (!hasScreen) {
        // Non-capture phase
        if (target === null) {
          moves.push({ from: pos, to: { row: targetRow, col: targetCol } });
        } else {
          // Found a screen piece, switch to capture phase
          hasScreen = true;
        }
      } else {
        // Capture phase: skip empty squares
        if (target === null) {
          // skip
        } else {
          // First piece after screen
          if (target.color !== piece.color) {
            moves.push({ from: pos, to: { row: targetRow, col: targetCol } });
          }
          // Stop scanning this ray regardless
          break;
        }
      }

      N++;
    }
  }

  return moves;
}