// bloom-deps:
import { CastlingRights, Move, BoardState, PieceType, Color } from '../types';

export function updateCastlingRights(
  castlingRights: CastlingRights,
  move: Move,
  board: BoardState
): CastlingRights {
  const result: CastlingRights = { ...castlingRights };

  const { from, to, capturedPiecePos } = move;

  // Check piece moving from its square
  const movingPiece = board[from.row][from.col];

  if (movingPiece !== null) {
    // White King moves from [0,4]
    if (
      movingPiece.type === PieceType.King &&
      movingPiece.color === Color.White &&
      from.row === 0 &&
      from.col === 4
    ) {
      result.whiteKingSide = false;
      result.whiteQueenSide = false;
    }

    // Black King moves from [7,4]
    if (
      movingPiece.type === PieceType.King &&
      movingPiece.color === Color.Black &&
      from.row === 7 &&
      from.col === 4
    ) {
      result.blackKingSide = false;
      result.blackQueenSide = false;
    }

    // White Rook moves from [0,0] (queenside)
    if (from.row === 0 && from.col === 0) {
      result.whiteQueenSide = false;
    }

    // White Rook moves from [0,7] (kingside)
    if (from.row === 0 && from.col === 7) {
      result.whiteKingSide = false;
    }

    // Black Rook moves from [7,0] (queenside)
    if (from.row === 7 && from.col === 0) {
      result.blackQueenSide = false;
    }

    // Black Rook moves from [7,7] (kingside)
    if (from.row === 7 && from.col === 7) {
      result.blackKingSide = false;
    }
  }

  // Check if a piece is captured at a rook starting square
  // Use capturedPiecePos if defined, otherwise use the 'to' position
  const capturePos = capturedPiecePos !== undefined ? capturedPiecePos : to;

  if (capturePos.row === 0 && capturePos.col === 0) {
    result.whiteQueenSide = false;
  }

  if (capturePos.row === 0 && capturePos.col === 7) {
    result.whiteKingSide = false;
  }

  if (capturePos.row === 7 && capturePos.col === 0) {
    result.blackQueenSide = false;
  }

  if (capturePos.row === 7 && capturePos.col === 7) {
    result.blackKingSide = false;
  }

  return result;
}