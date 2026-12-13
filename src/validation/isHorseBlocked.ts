// bloom-deps:
import { BoardState, Position } from '../types';
import { getCell } from '../boardUtils';

function sign(n: number): number {
  if (n > 0) return 1;
  if (n < 0) return -1;
  return 0;
}

export function isHorseBlocked(board: BoardState, from: Position, to: Position): boolean {
  try {
    const rowDiff = to.row - from.row;
    const colDiff = to.col - from.col;

    const blockerRow = from.row + sign(rowDiff) * (Math.abs(rowDiff) === 2 ? 1 : 0);
    const blockerCol = from.col + sign(colDiff) * (Math.abs(colDiff) === 2 ? 1 : 0);

    const blockerPos: Position = { row: blockerRow, col: blockerCol };

    let cell: ReturnType<typeof getCell>;
    try {
      cell = getCell(board, blockerPos);
    } catch (err) {
      throw new Error(`isHorseBlocked: failed to read blocker cell at [${blockerRow}][${blockerCol}]: ${err}`);
    }

    return cell !== null;
  } catch (err) {
    throw new Error(`isHorseBlocked: unexpected error: ${err}`);
  }
}