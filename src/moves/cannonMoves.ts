// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'cannon' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const rays: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of rays) {
    let hasScreen = false;

    for (let n = 1; ; n++) {
      const r = pos.row + dRow * n;
      const c = pos.col + dCol * n;

      if (r < 0 || r > 9 || c < 0 || c > 8) {
        break;
      }

      const cell = board[r][c];

      if (!hasScreen) {
        if (cell === null) {
          moves.push({ from: pos, to: { row: r, col: c } });
        } else {
          hasScreen = true;
        }
      } else {
        if (cell === null) {
          continue;
        } else if (cell.color !== color) {
          moves.push({ from: pos, to: { row: r, col: c } });
          break;
        } else {
          break;
        }
      }
    }
  }

  return moves;
}