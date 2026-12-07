import { Piece, Position, Move } from '../types';
import { getBishopMoves } from './bishopMoves';
import { getRookMoves } from './rookMoves';

export function getQueenMoves(board: (Piece | null)[][], position: Position): Move[] {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array structure');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('Board must be an 8x8 array structure');
    }
  }

  const { row, col } = position;

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('Position is out of bounds');
  }

  const piece = board[row][col];

  if (piece === null) {
    throw new Error('No piece at the given position');
  }

  if (piece.type !== 'queen') {
    throw new Error('Piece at position is not a queen');
  }

  // Clone the board to avoid mutating the original
  const clonedBoard: (Piece | null)[][] = board.map(r => r.slice());

  // Temporarily replace the queen with a rook to get rook moves
  const rookPiece: Piece = { type: 'rook', color: piece.color };
  clonedBoard[row][col] = rookPiece;
  const rookMoves = getRookMoves(clonedBoard, position);

  // Temporarily replace with a bishop to get bishop moves
  const bishopPiece: Piece = { type: 'bishop', color: piece.color };
  clonedBoard[row][col] = bishopPiece;
  const bishopMoves = getBishopMoves(clonedBoard, position);

  const allMoves: Move[] = [...rookMoves, ...bishopMoves];

  // Update the from position moves to reference the original position
  // (they should already be correct, but ensure consistency)

  const seen = new Set<string>();
  const uniqueMoves: Move[] = [];

  for (const move of allMoves) {
    const key = `${move.from.row},${move.from.col}->${move.to.row},${move.to.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueMoves.push(move);
    }
  }

  return uniqueMoves;
}