// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  const sourceCell = board[pos.row][pos.col];
  if (sourceCell === null || sourceCell.type !== 'cannon' || sourceCell.color !== color) {
    return [];
  }

  const moves: Move[] = [];
  const from: Position = { row: pos.row, col: pos.col };

  const rays: Array<{ dRow: number; dCol: number; maxN: number }> = [
    { dRow: -1, dCol: 0, maxN: pos.row },
    { dRow: 1, dCol: 0, maxN: 9 - pos.row },
    { dRow: 0, dCol: -1, maxN: pos.col },
    { dRow: 0, dCol: 1, maxN: 8 - pos.col },
  ];

  for (const { dRow, dCol, maxN } of rays) {
    let screenFound = false;

    for (let n = 1; n <= maxN; n++) {
      const tR = pos.row + dRow * n;
      const tC = pos.col + dCol * n;
      const cell = board[tR][tC];

      if (!screenFound) {
        if (cell === null) {
          moves.push({ from, to: { row: tR, col: tC }, captured: undefined });
        } else {
          screenFound = true;
        }
      } else {
        if (cell === null) {
          continue;
        } else if (cell.color !== color) {
          moves.push({ from, to: { row: tR, col: tC }, captured: cell });
          break;
        } else {
          break;
        }
      }
    }
  }

  return moves;
}