// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate pos boundaries
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  // Validate piece exists, is a chariot, and matches color
  if (!piece || piece.type !== 'chariot' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Define 4 orthogonal rays: [rowDelta, colDelta]
  const rays: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of rays) {
    let n = 1;
    while (true) {
      const tR = pos.row + dr * n;
      const tC = pos.col + dc * n;

      // Check board boundaries
      if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
        break;
      }

      const target = board[tR][tC];

      if (target === null) {
        // Empty square: add move and continue
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: tR, col: tC } });
        n++;
      } else if (target.color !== color) {
        // Opponent piece: add move and stop ray
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: tR, col: tC } });
        break;
      } else {
        // Friendly piece: stop ray without adding
        break;
      }
    }
  }

  return moves;
}