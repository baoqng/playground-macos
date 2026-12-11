// bloom-deps:
import { Board, Position, PieceType } from '../types';

export function getChariotMoves(board: Board, pos: Position): Position[] {
  try {
    const { row, col } = pos;

    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    const piece = board[row][col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== PieceType.CHARIOT) {
      return [];
    }

    const color = piece.color;
    const results: Position[] = [];

    const directions: Array<{ dRow: number; dCol: number }> = [
      { dRow: -1, dCol: 0 },
      { dRow: 1, dCol: 0 },
      { dRow: 0, dCol: -1 },
      { dRow: 0, dCol: 1 },
    ];

    for (const { dRow, dCol } of directions) {
      let n = 1;
      while (true) {
        const newRow = row + dRow * n;
        const newCol = col + dCol * n;

        if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
          break;
        }

        try {
          const targetCell = board[newRow][newCol];

          if (targetCell === null || targetCell === undefined) {
            results.push({ row: newRow, col: newCol });
            n++;
            continue;
          }

          if (targetCell.color !== color) {
            results.push({ row: newRow, col: newCol });
            break;
          }

          break;
        } catch (cellError) {
          break;
        }
      }
    }

    return results;
  } catch (error) {
    return [];
  }
}