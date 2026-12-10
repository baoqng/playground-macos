// bloom-deps:
import { Board, Position, Move } from '../types';

export function getKnightMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null || piece.type !== 'knight') {
    return [];
  }

  const offsets: [number, number][] = [
    [-2, -1],
    [-2, +1],
    [-1, -2],
    [-1, +2],
    [+1, -2],
    [+1, +2],
    [+2, -1],
    [+2, +1],
  ];

  const moves: Move[] = [];

  for (const [dRow, dCol] of offsets) {
    const targetRow = row + dRow;
    const targetCol = col + dCol;

    if (targetRow < 0 || targetRow > 7 || targetCol < 0 || targetCol > 7) {
      continue;
    }

    const targetPiece = board[targetRow][targetCol];

    if (targetPiece === null || targetPiece.color !== piece.color) {
      moves.push({
        from: { row, col },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}