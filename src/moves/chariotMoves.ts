// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is a chariot
  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];
  const from: Position = { row, col };

  // Define four rays: up, down, left, right
  const rays: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of rays) {
    let n = 1;
    while (true) {
      const tRow = row + dRow * n;
      const tCol = col + dCol * n;

      // Check board bounds
      if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
        break;
      }

      const target = board[tRow][tCol];

      if (target === null) {
        // Empty cell: add move and continue
        moves.push({ from, to: { row: tRow, col: tCol } });
      } else if (target.color !== piece.color) {
        // Opponent piece: add move and stop
        moves.push({ from, to: { row: tRow, col: tCol } });
        break;
      } else {
        // Friendly piece: stop without adding
        break;
      }

      n++;
    }
  }

  return moves;
}