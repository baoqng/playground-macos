// bloom-deps:
import { Board, Move, Piece, Position, Square, Color, PieceType } from './types';
import { cloneBoard, getPiece, setPiece } from './board';

export function applyMoveToBoard(board: Board, move: Move): Board {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('board must be a valid Board array');
  }
  if (!move || typeof move !== 'object') {
    throw new TypeError('move must be a valid Move object');
  }
  if (!move.from || typeof move.from.row !== 'number' || typeof move.from.col !== 'number') {
    throw new TypeError('move.from must be a valid Position');
  }
  if (!move.to || typeof move.to.row !== 'number' || typeof move.to.col !== 'number') {
    throw new TypeError('move.to must be a valid Position');
  }
  if (!move.piece || typeof move.piece !== 'object') {
    throw new TypeError('move.piece must be a valid Piece');
  }

  const newBoard = cloneBoard(board);

  const movedPiece: Piece = {
    type: move.piece.type,
    color: move.piece.color,
    hasMoved: true,
  };

  // Handle promotion: replace pawn with promotion piece
  if (move.moveType === 'promotion') {
    const promotionType: PieceType = move.promotionPiece ?? 'queen';
    const promotedPiece: Piece = {
      type: promotionType,
      color: move.piece.color,
      hasMoved: true,
    };
    setPiece(newBoard, move.from, null);
    setPiece(newBoard, move.to, promotedPiece);
    return newBoard;
  }

  // Handle en passant: remove the captured pawn
  if (move.moveType === 'enPassant') {
    setPiece(newBoard, move.from, null);
    setPiece(newBoard, move.to, movedPiece);
    // Remove the captured pawn: it's on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = move.from.row;
    const capturedPawnCol = move.to.col;
    setPiece(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
    return newBoard;
  }

  // Handle kingside castling
  if (move.moveType === 'castleKingside') {
    const row = move.from.row;
    // Move king
    setPiece(newBoard, move.from, null);
    setPiece(newBoard, move.to, movedPiece);
    // Move rook from col 7 to col 5
    const rook = getPiece(newBoard, { row, col: 7 });
    if (rook) {
      const movedRook: Piece = { ...rook, hasMoved: true };
      setPiece(newBoard, { row, col: 7 }, null);
      setPiece(newBoard, { row, col: 5 }, movedRook);
    }
    return newBoard;
  }

  // Handle queenside castling
  if (move.moveType === 'castleQueenside') {
    const row = move.from.row;
    // Move king
    setPiece(newBoard, move.from, null);
    setPiece(newBoard, move.to, movedPiece);
    // Move rook from col 0 to col 3
    const rook = getPiece(newBoard, { row, col: 0 });
    if (rook) {
      const movedRook: Piece = { ...rook, hasMoved: true };
      setPiece(newBoard, { row, col: 0 }, null);
      setPiece(newBoard, { row, col: 3 }, movedRook);
    }
    return newBoard;
  }

  // Normal move or capture
  setPiece(newBoard, move.from, null);
  setPiece(newBoard, move.to, movedPiece);

  return newBoard;
}

export function executeMove(
  board: Board,
  move: Move
): { newBoard: Board; capturedPiece: Piece | null; enPassantTarget: Position | null } {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('board must be a valid Board array');
  }
  if (!move || typeof move !== 'object') {
    throw new TypeError('move must be a valid Move object');
  }
  if (!move.from || typeof move.from.row !== 'number' || typeof move.from.col !== 'number') {
    throw new TypeError('move.from must be a valid Position');
  }
  if (!move.to || typeof move.to.row !== 'number' || typeof move.to.col !== 'number') {
    throw new TypeError('move.to must be a valid Position');
  }
  if (!move.piece || typeof move.piece !== 'object') {
    throw new TypeError('move.piece must be a valid Piece');
  }

  let capturedPiece: Piece | null = null;

  // Determine the captured piece
  if (move.moveType === 'enPassant') {
    // The captured pawn is at move.from.row, move.to.col
    const capturedPawnSquare = getPiece(board, { row: move.from.row, col: move.to.col });
    capturedPiece = capturedPawnSquare ?? (move as any).capturedPiece ?? null;
  } else if (move.moveType === 'capture' || move.moveType === 'promotion') {
    // Could be a capture promotion
    const targetSquare = getPiece(board, move.to);
    capturedPiece = targetSquare ?? (move as any).capturedPiece ?? null;
  } else {
    capturedPiece = (move as any).capturedPiece ?? null;
  }

  const newBoard = applyMoveToBoard(board, move);

  // Calculate new en passant target
  let enPassantTarget: Position | null = null;

  if (move.piece.type === 'pawn') {
    const rowDiff = move.to.row - move.from.row;
    // If pawn moved two squares, set en passant target
    if (Math.abs(rowDiff) === 2) {
      const epRow = move.from.row + rowDiff / 2;
      enPassantTarget = { row: epRow, col: move.from.col };
    }
  }

  return { newBoard, capturedPiece, enPassantTarget };
}