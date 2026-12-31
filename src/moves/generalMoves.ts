// bloom-deps:
import { Board, Position, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;

  const offsets: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const targetRow = pos.row + dR;
    const targetCol = pos.col + dC;

    if (
      targetRow < palace.rowMin || targetRow > palace.rowMax ||
      targetCol < palace.colMin || targetCol > palace.colMax
    ) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];
    if (targetCell === null || targetCell.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: targetRow, col: targetCol }
      });
    }
  }

  return moves;
}