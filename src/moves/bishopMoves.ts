// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getBishopMoves(board: (Piece | null)[][], position: Position): Move[] {
  if (!board || board.length !== 8 || board.some(row => !row || row.length !== 8)) {
    throw new Error('Board must be an 8x8 2D array');
  }

  if (
    position.row < 0 || position.row > 7 ||
    position.col < 0 || position.col > 7
  ) {
    throw new Error('Position is out of bounds [0, 7]');
  }

  const piece = board[position.row][position.col];

  if (piece === null) {
    throw new Error('No piece at the given position');
  }

  if (piece.type !== 'bishop') {
    throw new Error('Piece at the given position is not a bishop');
  }

  const moves: Move[] = [];

  // Diagonal directions: NE, SE, SW, NW
  const directions: [number, number][] = [
    [-1, 1],  // NE
    [1, 1],   // SE
    [1, -1],  // SW
    [-1, -1], // NW
  ];

  for (const [rowDelta, colDelta] of directions) {
    let currentRow = position.row + rowDelta;
    let currentCol = position.col + colDelta;

    while (currentRow >= 0 && currentRow <= 7 && currentCol >= 0 && currentCol <= 7) {
      const targetPiece = board[currentRow][currentCol];

      if (targetPiece === null) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
        });
      } else {
        if (targetPiece.color !== piece.color) {
          // Capture opponent's piece
          moves.push({
            from: { row: position.row, col: position.col },
            to: { row: currentRow, col: currentCol },
          });
        }
        // Stop sliding in this direction after encountering any piece
        break;
      }

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}