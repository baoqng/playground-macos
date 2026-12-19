// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (!piece || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 9 && c >= 0 && c <= 8;

  const moves: Move[] = [];

  const directions: Array<{ blockRow: number; blockCol: number; targets: Array<{ dr: number; dc: number }> }> = [
    {
      blockRow: row - 1,
      blockCol: col,
      targets: [
        { dr: -2, dc: -1 },
        { dr: -2, dc: +1 },
      ],
    },
    {
      blockRow: row + 1,
      blockCol: col,
      targets: [
        { dr: +2, dc: -1 },
        { dr: +2, dc: +1 },
      ],
    },
    {
      blockRow: row,
      blockCol: col - 1,
      targets: [
        { dr: -1, dc: -2 },
        { dr: +1, dc: -2 },
      ],
    },
    {
      blockRow: row,
      blockCol: col + 1,
      targets: [
        { dr: -1, dc: +2 },
        { dr: +1, dc: +2 },
      ],
    },
  ];

  for (const dir of directions) {
    const { blockRow, blockCol } = dir;

    if (!isInBounds(blockRow, blockCol)) {
      continue;
    }

    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    for (const { dr, dc } of dir.targets) {
      const targetRow = row + dr;
      const targetCol = col + dc;

      if (!isInBounds(targetRow, targetCol)) {
        continue;
      }

      const targetPiece = board[targetRow][targetCol];

      if (targetPiece !== null && targetPiece.color === color) {
        continue;
      }

      moves.push({
        from: { row, col },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}