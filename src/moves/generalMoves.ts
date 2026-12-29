// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  const palaceBounds = color === 'red'
    ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
    : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  const { rowMin, rowMax, colMin, colMax } = palaceBounds;

  if (
    pos.row < rowMin || pos.row > rowMax ||
    pos.col < colMin || pos.col > colMax
  ) {
    return [];
  }

  const cell = board[pos.row][pos.col];
  if (cell === null || cell.type !== 'general' || cell.color !== color) {
    return [];
  }

  const offsets: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const tR = pos.row + dr;
    const tC = pos.col + dc;

    if (tR < rowMin || tR > rowMax || tC < colMin || tC > colMax) {
      continue;
    }

    const targetCell = board[tR][tC];

    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
    };

    if (targetCell !== null) {
      move.captured = targetCell;
    }

    moves.push(move);
  }

  return moves;
}