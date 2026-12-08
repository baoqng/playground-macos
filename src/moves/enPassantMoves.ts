// bloom-deps:
import { BoardState, Position, Color, Move, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getEnPassantMoves(
  board: BoardState,
  pos: Position,
  color: Color,
  moveHistory: Move[]
): Move[] {
  if (moveHistory.length === 0) {
    return [];
  }

  const lastMove = moveHistory[moveHistory.length - 1];

  const moves: Move[] = [];

  if (color === Color.White) {
    if (pos.row !== 4) {
      return [];
    }

    // Last move must be a black pawn moving from row 6 to row 4
    if (lastMove.from.row !== 6 || lastMove.to.row !== 4) {
      return [];
    }

    const opponentPawnCol = lastMove.to.col;

    // Check if the opponent pawn is adjacent
    if (Math.abs(opponentPawnCol - pos.col) !== 1) {
      return [];
    }

    // Verify there's actually an opponent pawn at that position on the board
    const opponentPiece = board[4][opponentPawnCol];
    if (
      !opponentPiece ||
      opponentPiece.type !== PieceType.Pawn ||
      opponentPiece.color !== Color.Black
    ) {
      return [];
    }

    const toPos: Position = { row: 5, col: opponentPawnCol };

    if (!isInBounds(toPos)) {
      return [];
    }

    const capturedPiecePos: Position = { row: 4, col: opponentPawnCol };

    moves.push({
      from: pos,
      to: toPos,
      isEnPassant: true,
      capturedPiecePos,
    });
  } else {
    // Color.Black
    if (pos.row !== 3) {
      return [];
    }

    // Last move must be a white pawn moving from row 1 to row 3
    if (lastMove.from.row !== 1 || lastMove.to.row !== 3) {
      return [];
    }

    const opponentPawnCol = lastMove.to.col;

    // Check if the opponent pawn is adjacent
    if (Math.abs(opponentPawnCol - pos.col) !== 1) {
      return [];
    }

    // Verify there's actually an opponent pawn at that position on the board
    const opponentPiece = board[3][opponentPawnCol];
    if (
      !opponentPiece ||
      opponentPiece.type !== PieceType.Pawn ||
      opponentPiece.color !== Color.White
    ) {
      return [];
    }

    const toPos: Position = { row: 2, col: opponentPawnCol };

    if (!isInBounds(toPos)) {
      return [];
    }

    const capturedPiecePos: Position = { row: 3, col: opponentPawnCol };

    moves.push({
      from: pos,
      to: toPos,
      isEnPassant: true,
      capturedPiecePos,
    });
  }

  return moves;
}