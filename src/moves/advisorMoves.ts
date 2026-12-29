// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  try {
    const piece = board[pos.row][pos.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'advisor') {
      return [];
    }

    const color = piece.color;
    const moves: Move[] = [];

    const directions = [
      [-1, -1],
      [-1, +1],
      [+1, -1],
      [+1, +1],
    ];

    const inPalace = (r: number, c: number): boolean => {
      if (color === 'red') {
        return r >= 7 && r <= 9 && c >= 3 && c <= 5;
      } else {
        return r >= 0 && r <= 2 && c >= 3 && c <= 5;
      }
    };

    for (const [dr, dc] of directions) {
      const tR = pos.row + dr;
      const tC = pos.col + dc;

      if (!inPalace(tR, tC)) {
        continue;
      }

      const target = board[tR][tC];

      if (target !== null && target !== undefined && target.color === color) {
        continue;
      }

      const move: Move = {
        from: { row: pos.row, col: pos.col },
        to: { row: tR, col: tC },
        captured: target === null || target === undefined ? null : target,
      };

      moves.push(move);
    }

    return moves;
  } catch {
    return [];
  }
}