// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getBishopMoves(board: Board, pos: Position): Move[] {
  if (!board || board.length !== 8) {
    throw new Error('Board must be an 8×8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!board[i] || board[i].length !== 8) {
      throw new Error('Board must be an 8×8 array');
    }
  }
  if (!isInBounds(pos)) {
    throw new Error('Position is out of bounds');
  }

  const moves: Move[] = [];
  const piece = board[pos.row][pos.col];
  const bishopColor = piece ? piece.color : null;

  const directions = [
    { rowDelta: 1, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: -1, colDelta: -1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    let currentRow = pos.row + rowDelta;
    let currentCol = pos.col + colDelta;

    while (isInBounds({ row: currentRow, col: currentCol })) {
      const targetSquare = board[currentRow][currentCol];

      if (targetSquare === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (targetSquare.color !== bishopColor) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
          capturedPiecePos: { row: currentRow, col: currentCol },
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