import { BoardType, Position, Color, Move } from '../types';

export function getElephantMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null || pos === undefined) {
    return [];
  }

  const { row, col } = pos;

  if (
    board == null ||
    board[row] == null ||
    board[row][col] == null ||
    board[row][col]!.type !== 'elephant'
  ) {
    return [];
  }

  // Check that the piece at pos matches the requested color
  if (board[row][col]!.color !== color) {
    return [];
  }

  const riverMin = color === 'black' ? 0 : 5;
  const riverMax = color === 'black' ? 4 : 9;

  const diagonalOffsets: Array<{ dRow: number; dCol: number; blockRow: number; blockCol: number }> = [
    { dRow: -2, dCol: -2, blockRow: -1, blockCol: -1 },
    { dRow: -2, dCol: +2, blockRow: -1, blockCol: +1 },
    { dRow: +2, dCol: -2, blockRow: +1, blockCol: -1 },
    { dRow: +2, dCol: +2, blockRow: +1, blockCol: +1 },
  ];

  const moves: Move[] = [];

  for (const { dRow, dCol, blockRow, blockCol } of diagonalOffsets) {
    const toRow = row + dRow;
    const toCol = col + dCol;

    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    if (toRow < riverMin || toRow > riverMax) {
      continue;
    }

    const bRow = row + blockRow;
    const bCol = col + blockCol;

    if (board[bRow][bCol] !== null) {
      continue;
    }

    const target = board[toRow][toCol];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({ from: pos, to: { row: toRow, col: toCol } });
  }

  return moves;
}