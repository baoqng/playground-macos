// bloom-deps:
import { Board, Position } from '../types';

export function getCannonMoves(board: Board, pos: Position): Position[] {
  // Validate input
  if (
    !board ||
    pos == null ||
    pos.row == null ||
    pos.col == null ||
    pos.row < 0 ||
    pos.row > 9 ||
    pos.col < 0 ||
    pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row]?.[pos.col];
  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const cannonColor = piece.color;
  const moves: Position[] = [];

  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;
    let foundScreen = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!foundScreen) {
        if (cell === null) {
          // Empty square — valid non-capture move
          moves.push({ row: r, col: c });
        } else {
          // This piece becomes the screen
          foundScreen = true;
        }
      } else {
        // Past the screen — looking for capture target
        if (cell !== null) {
          // First occupied square past screen
          if (cell.color !== cannonColor) {
            // Opponent piece — valid capture
            moves.push({ row: r, col: c });
          }
          // Whether opponent or same color, stop scanning
          break;
        }
        // Empty square past screen — skip and continue
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}