// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'cannon' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const rays: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of rays) {
    let phase = 1;

    for (let n = 1; ; n++) {
      const tR = pos.row + dr * n;
      const tC = pos.col + dc * n;

      if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
        break;
      }

      const target = board[tR][tC];

      if (phase === 1) {
        if (target === null) {
          moves.push({ from: pos, to: { row: tR, col: tC } });
        } else {
          // Any piece becomes the screen; transition to phase 2 without adding a move
          phase = 2;
        }
      } else {
        // phase === 2
        if (target === null) {
          // Skip empty cells in phase 2
          continue;
        } else {
          if (target.color !== color) {
            // Opponent piece: capture and stop
            moves.push({ from: pos, to: { row: tR, col: tC } });
          }
          // Both friendly and opponent: stop the ray
          break;
        }
      }
    }
  }

  return moves;
}