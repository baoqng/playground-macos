// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { RED_PALACE_ROWS, RED_PALACE_COLS, BLACK_PALACE_ROWS, BLACK_PALACE_COLS } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null) {
    return [];
  }

  if (piece.type !== 'general') {
    return [];
  }

  if (piece.color !== color) {
    return [];
  }

  const palaceRows = color === 'red' ? RED_PALACE_ROWS : BLACK_PALACE_ROWS;
  const palaceCols = color === 'red' ? RED_PALACE_COLS : BLACK_PALACE_COLS;

  const candidates: Position[] = [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 },
  ];

  const moves: Move[] = [];

  for (const target of candidates) {
    if (!palaceRows.includes(target.row) || !palaceCols.includes(target.col)) {
      continue;
    }

    const targetPiece = board[target.row][target.col];

    if (targetPiece === null || targetPiece.color !== color) {
      moves.push({ from: { row, col }, to: { row: target.row, col: target.col } });
    }
  }

  return moves;
}