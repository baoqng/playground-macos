// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getRookMoves(board: (Piece | null)[][], position: Position): Move[] {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  const { row, col } = position;

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Position (${row}, ${col}) is outside the board bounds [0, 7]`);
  }

  const piece = board[row][col];

  if (piece === null) {
    throw new Error(`No piece at position (${row}, ${col})`);
  }

  if (piece.type !== 'rook') {
    throw new Error(`Piece at position (${row}, ${col}) is not a rook, it is a ${piece.type}`);
  }

  const moves: Move[] = [];
  const directions = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of directions) {
    let currentRow = row + dRow;
    let currentCol = col + dCol;

    while (currentRow >= 0 && currentRow <= 7 && currentCol >= 0 && currentCol <= 7) {
      const targetPiece = board[currentRow][currentCol];

      if (targetPiece === null) {
        moves.push({
          from: { row, col },
          to: { row: currentRow, col: currentCol },
        });
      } else if (targetPiece.color !== piece.color) {
        // Capture opponent piece
        moves.push({
          from: { row, col },
          to: { row: currentRow, col: currentCol },
        });
        break; // Stop after capturing
      } else {
        // Same color piece blocks
        break;
      }

      currentRow += dRow;
      currentCol += dCol;
    }
  }

  return moves;
}