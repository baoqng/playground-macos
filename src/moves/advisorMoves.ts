// bloom-deps:
import { BoardType, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null) {
    return [];
  }

  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece == null || piece.type !== 'advisor' || piece.color !== color) {
    return [];
  }

  const offsets: [number, number][] = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const moves: Move[] = [];

  for (const [drow, dcol] of offsets) {
    const destRow = row + drow;
    const destCol = col + dcol;

    let inPalace = false;
    if (color === 'black') {
      inPalace = destRow >= 0 && destRow <= 2 && destCol >= 3 && destCol <= 5;
    } else {
      inPalace = destRow >= 7 && destRow <= 9 && destCol >= 3 && destCol <= 5;
    }

    if (!inPalace) {
      continue;
    }

    const target = board[destRow][destCol];
    if (target != null && target.color === color) {
      continue;
    }

    moves.push({ from: pos, to: { row: destRow, col: destCol } });
  }

  return moves;
}