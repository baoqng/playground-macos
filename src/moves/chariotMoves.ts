// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Return [] if pos is out of bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Return [] if cell is null or piece is not a chariot
  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  // Directions: [rowDelta, colDelta]
  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let n = 1;
    while (true) {
      const newRow = row + dr * n;
      const newCol = col + dc * n;

      // Check board bounds
      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        // Empty cell: add move and continue
        moves.push({ from: { row, col }, to: { row: newRow, col: newCol } });
      } else if (target.color !== color) {
        // Opposite color: add move (capture) and stop
        moves.push({ from: { row, col }, to: { row: newRow, col: newCol } });
        break;
      } else {
        // Same color: stop without adding
        break;
      }

      n++;
    }
  }

  return moves;
}