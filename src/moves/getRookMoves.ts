// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getRookMoves(board: Board, pos: Position): Move[] {
  if (
    pos.row < 0 || pos.row > 7 ||
    pos.col < 0 || pos.col > 7 ||
    !isInBounds(pos)
  ) {
    throw new Error(`Position out of bounds: row=${pos.row}, col=${pos.col}`);
  }

  const moves: Move[] = [];
  const piece = board[pos.row][pos.col];
  const color = piece ? piece.color : null;

  const directions: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const [dRow, dCol] of directions) {
    let currentRow = pos.row + dRow;
    let currentCol = pos.col + dCol;

    while (isInBounds({ row: currentRow, col: currentCol })) {
      const target = board[currentRow][currentCol];

      if (target === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
        });
      } else {
        if (target.color !== color) {
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: currentRow, col: currentCol },
            capturedPiecePos: { row: currentRow, col: currentCol },
          });
        }
        break;
      }

      currentRow += dRow;
      currentCol += dCol;
    }
  }

  return moves;
}