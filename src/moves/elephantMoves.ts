// bloom-deps:
import { Board, Position, Move, RED_SIDE_ROWS, BLACK_SIDE_ROWS } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;
  const piece = board[row][col];

  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const directions = [
    { eyeRowDelta: -1, eyeColDelta: -1, targetRowDelta: -2, targetColDelta: -2 },
    { eyeRowDelta: -1, eyeColDelta: +1, targetRowDelta: -2, targetColDelta: +2 },
    { eyeRowDelta: +1, eyeColDelta: -1, targetRowDelta: +2, targetColDelta: -2 },
    { eyeRowDelta: +1, eyeColDelta: +1, targetRowDelta: +2, targetColDelta: +2 },
  ];

  const rowMin = color === 'red' ? RED_SIDE_ROWS.min : BLACK_SIDE_ROWS.min;
  const rowMax = color === 'red' ? RED_SIDE_ROWS.max : BLACK_SIDE_ROWS.max;

  for (const dir of directions) {
    const eyeRow = row + dir.eyeRowDelta;
    const eyeCol = col + dir.eyeColDelta;
    const targetRow = row + dir.targetRowDelta;
    const targetCol = col + dir.targetColDelta;

    // Check eye cell is on board
    if (eyeRow < 0 || eyeRow > 9 || eyeCol < 0 || eyeCol > 8) {
      continue;
    }

    // Check eye cell is not occupied
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check target is on board
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // Check river constraint
    if (targetRow < rowMin || targetRow > rowMax) {
      continue;
    }

    // Check target cell: must be empty or enemy
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({ from: { row, col }, to: { row: targetRow, col: targetCol } });
  }

  return moves;
}