// bloom-deps:
import { Board, Position, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const offsets: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  const inPalace = (row: number, col: number): boolean => {
    if (color === 'red') {
      return row >= 7 && row <= 9 && col >= 3 && col <= 5;
    } else {
      return row >= 0 && row <= 2 && col >= 3 && col <= 5;
    }
  };

  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const toRow = pos.row + dR;
    const toCol = pos.col + dC;

    if (!inPalace(toRow, toCol)) {
      continue;
    }

    const target = board[toRow][toCol];
    if (target === null || target.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: toRow, col: toCol },
      });
    }
  }

  return moves;
}