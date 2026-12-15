// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check that the cell contains a Soldier of the given color
  const piece = board[row][col];
  if (!piece || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const isValidTarget = (r: number, c: number): boolean => {
    if (r < 0 || r > 9 || c < 0 || c > 8) return false;
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  const addMove = (r: number, c: number): void => {
    if (isValidTarget(r, c)) {
      moves.push({ from: { row, col }, to: { row: r, col: c } });
    }
  };

  if (color === 'red') {
    // Red moves forward (decreasing row)
    addMove(row - 1, col);

    // After crossing the river (on Black's side, row <= 4), can also move sideways
    if (row <= 4) {
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // Black moves forward (increasing row)
    addMove(row + 1, col);

    // After crossing the river (on Red's side, row >= 5), can also move sideways
    if (row >= 5) {
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}