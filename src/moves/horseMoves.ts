// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Guard: pos out of bounds
  if (row < 0 || row >= 10 || col < 0 || col >= 9) {
    return [];
  }

  // Guard: cell is null or not a Horse of the given color
  const piece = board[row][col];
  if (!piece || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r < 10 && c >= 0 && c < 9;

  const isBlockingLegClear = (r: number, c: number): boolean =>
    isInBounds(r, c) && board[r][c] === null;

  const isTargetValid = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) return false;
    const cell = board[r][c];
    return cell === null || cell.color !== color;
  };

  const addMove = (toRow: number, toCol: number): void => {
    if (isTargetValid(toRow, toCol)) {
      moves.push({ from: { row, col }, to: { row: toRow, col: toCol } });
    }
  };

  // Step up: blocking leg at [row-1][col]
  if (isBlockingLegClear(row - 1, col)) {
    addMove(row - 2, col - 1);
    addMove(row - 2, col + 1);
  }

  // Step down: blocking leg at [row+1][col]
  if (isBlockingLegClear(row + 1, col)) {
    addMove(row + 2, col - 1);
    addMove(row + 2, col + 1);
  }

  // Step left: blocking leg at [row][col-1]
  if (isBlockingLegClear(row, col - 1)) {
    addMove(row - 1, col - 2);
    addMove(row + 1, col - 2);
  }

  // Step right: blocking leg at [row][col+1]
  if (isBlockingLegClear(row, col + 1)) {
    addMove(row - 1, col + 2);
    addMove(row + 1, col + 2);
  }

  return moves;
}