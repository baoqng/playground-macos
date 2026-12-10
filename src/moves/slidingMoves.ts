// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSlidingMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 7 || pos.col < 0 || pos.col > 7) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.type !== 'bishop' && piece.type !== 'rook' && piece.type !== 'queen') {
    return [];
  }

  const rookDirections: [number, number][] = [
    [-1, 0],
    [+1, 0],
    [0, -1],
    [0, +1],
  ];

  const bishopDirections: [number, number][] = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  let directions: [number, number][];

  if (piece.type === 'rook') {
    directions = rookDirections;
  } else if (piece.type === 'bishop') {
    directions = bishopDirections;
  } else {
    directions = [...rookDirections, ...bishopDirections];
  }

  const moves: Move[] = [];

  for (const [dR, dC] of directions) {
    for (let n = 1; n <= 7; n++) {
      const targetRow = pos.row + n * dR;
      const targetCol = pos.col + n * dC;

      if (targetRow < 0 || targetRow > 7 || targetCol < 0 || targetCol > 7) {
        break;
      }

      const targetSquare = board[targetRow][targetCol];

      if (targetSquare === null || targetSquare === undefined) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: targetRow, col: targetCol },
        });
        continue;
      }

      if (targetSquare.color === piece.color) {
        break;
      }

      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: targetRow, col: targetCol },
      });
      break;
    }
  }

  moves.sort((a, b) => {
    if (a.to.row !== b.to.row) {
      return a.to.row - b.to.row;
    }
    return a.to.col - b.to.col;
  });

  return moves;
}