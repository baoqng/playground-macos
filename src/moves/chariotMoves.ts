// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at pos
  const piece = board[row][col];
  if (!piece || piece.type !== 'chariot' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Define the four orthogonal rays: up, down, left, right
  const rays: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of rays) {
    let n = 1;
    while (true) {
      const newRow = row + dr * n;
      const newCol = col + dc * n;

      // Check bounds
      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        // Empty cell: add move and continue
        moves.push({ from: { row, col }, to: { row: newRow, col: newCol } });
      } else if (target.color !== color) {
        // Opponent piece: add capture move and stop
        moves.push({ from: { row, col }, to: { row: newRow, col: newCol } });
        break;
      } else {
        // Own piece: stop without adding
        break;
      }

      n++;
    }
  }

  return moves;
}