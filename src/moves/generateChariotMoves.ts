// bloom-deps:
import { BoardState, Position, Move, Piece } from '../types';

export function generateChariotMoves(board: BoardState, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];

  const rays: Array<{ rowDelta: number; colDelta: number }> = [
    { rowDelta: 1, colDelta: 0 },
    { rowDelta: -1, colDelta: 0 },
    { rowDelta: 0, colDelta: 1 },
    { rowDelta: 0, colDelta: -1 },
  ];

  for (const { rowDelta, colDelta } of rays) {
    let currentRow = pos.row + rowDelta;
    let currentCol = pos.col + colDelta;

    while (currentRow >= 0 && currentRow <= 9 && currentCol >= 0 && currentCol <= 8) {
      const target = board[currentRow][currentCol];

      if (target === null || target === undefined) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (target.color !== piece.color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
          captured: target,
        });
        break;
      } else {
        break;
      }

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}