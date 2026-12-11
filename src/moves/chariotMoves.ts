// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (board == null || board === undefined) {
      return [];
    }

    const { row, col } = pos;

    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    const moves: Move[] = [];

    const directions: Array<{ dR: number; dC: number }> = [
      { dR: -1, dC: 0 },
      { dR: 1, dC: 0 },
      { dR: 0, dC: -1 },
      { dR: 0, dC: 1 },
    ];

    for (const { dR, dC } of directions) {
      try {
        let n = 1;
        while (true) {
          const targetR = row + dR * n;
          const targetC = col + dC * n;

          if (targetR < 0 || targetR > 9 || targetC < 0 || targetC > 8) {
            break;
          }

          let targetCell: ReturnType<() => (typeof board)[number][number]> | undefined;
          try {
            const targetRow = board[targetR];
            if (targetRow === undefined || targetRow === null) {
              break;
            }
            targetCell = targetRow[targetC];
          } catch (cellErr) {
            break;
          }

          if (targetCell === null || targetCell === undefined) {
            moves.push({
              from: { row, col },
              to: { row: targetR, col: targetC },
              captured: undefined,
            });
            n++;
            continue;
          }

          if (targetCell.color !== color) {
            moves.push({
              from: { row, col },
              to: { row: targetR, col: targetC },
              captured: targetCell,
            });
          }

          break;
        }
      } catch (dirErr) {
        continue;
      }
    }

    return moves;
  } catch (err) {
    return [];
  }
}