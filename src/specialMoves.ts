// bloom-deps:
import { Color, PieceType, Piece, Position, Move } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function createMove(
  from: Position,
  to: Position,
  captured: Piece | null = null,
  promotion: PieceType | null = null,
  isCastling: boolean = false,
  isEnPassant: boolean = false
): Move {
  return { from, to, captured, promotion, isCastling, isEnPassant };
}

export function getCastlingMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece,
  isSquareAttackedFn: (board: (Piece | null)[][], pos: Position, byColor: Color) => boolean
): Move[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a 2D array');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a Position object');
  }
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a Piece object');
  }
  if (typeof isSquareAttackedFn !== 'function') {
    throw new TypeError('isSquareAttackedFn must be a function');
  }

  const moves: Move[] = [];

  if (piece.type !== PieceType.King) {
    return moves;
  }

  if (piece.hasMoved) {
    return moves;
  }

  const { row, col } = position;
  const opponentColor = piece.color === Color.White ? Color.Black : Color.White;

  // King must not currently be in check
  if (isSquareAttackedFn(board, { row, col }, opponentColor)) {
    return moves;
  }

  // Expected king starting column
  if (col !== 4) {
    return moves;
  }

  // White: row 7, Black: row 0
  const expectedRow = piece.color === Color.White ? 7 : 0;
  if (row !== expectedRow) {
    return moves;
  }

  // Kingside castling (rook at col 7)
  const kingsideRook = board[row][7];
  if (
    kingsideRook !== null &&
    kingsideRook !== undefined &&
    typeof kingsideRook === 'object' &&
    kingsideRook.type === PieceType.Rook &&
    kingsideRook.color === piece.color &&
    !kingsideRook.hasMoved
  ) {
    // Squares between king and rook must be empty: cols 5, 6
    const kingsideClear =
      board[row][5] === null &&
      board[row][6] === null;

    if (kingsideClear) {
      // King must not pass through or land on attacked squares: cols 5, 6
      const col5Attacked = isSquareAttackedFn(board, { row, col: 5 }, opponentColor);
      const col6Attacked = isSquareAttackedFn(board, { row, col: 6 }, opponentColor);

      if (!col5Attacked && !col6Attacked) {
        moves.push(createMove(
          { row, col },
          { row, col: 6 },
          null,
          null,
          true,
          false
        ));
      }
    }
  }

  // Queenside castling (rook at col 0)
  const queensideRook = board[row][0];
  if (
    queensideRook !== null &&
    queensideRook !== undefined &&
    typeof queensideRook === 'object' &&
    queensideRook.type === PieceType.Rook &&
    queensideRook.color === piece.color &&
    !queensideRook.hasMoved
  ) {
    // Squares between king and rook must be empty: cols 1, 2, 3
    const queensideClear =
      board[row][1] === null &&
      board[row][2] === null &&
      board[row][3] === null;

    if (queensideClear) {
      // King must not pass through or land on attacked squares: cols 3, 2
      const col3Attacked = isSquareAttackedFn(board, { row, col: 3 }, opponentColor);
      const col2Attacked = isSquareAttackedFn(board, { row, col: 2 }, opponentColor);

      if (!col3Attacked && !col2Attacked) {
        moves.push(createMove(
          { row, col },
          { row, col: 2 },
          null,
          null,
          true,
          false
        ));
      }
    }
  }

  return moves;
}

export function getEnPassantMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece,
  enPassantTarget: Position | null
): Move[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a 2D array');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a Position object');
  }
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a Piece object');
  }

  const moves: Move[] = [];

  if (piece.type !== PieceType.Pawn) {
    return moves;
  }

  if (enPassantTarget === null || enPassantTarget === undefined) {
    return moves;
  }

  const { row, col } = position;

  // White pawns move from row 6 toward row 0 (direction = -1)
  // Black pawns move from row 1 toward row 7 (direction = +1)
  // En passant is only possible from the 5th rank:
  // White en passant capture: pawn on row 3, target row 2
  // Black en passant capture: pawn on row 4, target row 5

  const direction = piece.color === Color.White ? -1 : 1;
  const enPassantRow = piece.color === Color.White ? 3 : 4;

  if (row !== enPassantRow) {
    return moves;
  }

  // The en passant target must be on the row diagonally ahead
  const targetRow = row + direction;
  if (enPassantTarget.row !== targetRow) {
    return moves;
  }

  // Target column must be adjacent to current column
  const colDiff = enPassantTarget.col - col;
  if (colDiff !== 1 && colDiff !== -1) {
    return moves;
  }

  if (!isInBounds(targetRow, enPassantTarget.col)) {
    return moves;
  }

  // The captured pawn is on the same row as the moving pawn, at the target column
  const capturedPawnRow = row;
  const capturedPawnCol = enPassantTarget.col;
  const capturedPiece = board[capturedPawnRow][capturedPawnCol];

  if (
    capturedPiece !== null &&
    capturedPiece !== undefined &&
    typeof capturedPiece === 'object' &&
    capturedPiece.type === PieceType.Pawn &&
    capturedPiece.color !== piece.color
  ) {
    moves.push(createMove(
      { row, col },
      { row: targetRow, col: enPassantTarget.col },
      capturedPiece,
      null,
      false,
      true
    ));
  }

  return moves;
}

export function getPromotionMoves(
  board: (Piece | null)[][],
  position: Position,
  piece: Piece
): Move[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a 2D array');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a Position object');
  }
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a Piece object');
  }

  const moves: Move[] = [];

  if (piece.type !== PieceType.Pawn) {
    return moves;
  }

  const { row, col } = position;

  // White promotes on row 0 (rank 8), Black promotes on row 7 (rank 1)
  // Penultimate rank: White on row 1, Black on row 6
  const promotionRow = piece.color === Color.White ? 0 : 7;
  const penultimateRow = piece.color === Color.White ? 1 : 6;
  const direction = piece.color === Color.White ? -1 : 1;

  if (row !== penultimateRow) {
    return moves;
  }

  const promotionPieces: PieceType[] = [
    PieceType.Queen,
    PieceType.Rook,
    PieceType.Bishop,
    PieceType.Knight,
  ];

  // Forward promotion
  const forwardRow = row + direction;
  if (forwardRow === promotionRow && isInBounds(forwardRow, col)) {
    const forwardSquare = board[forwardRow][col];
    if (forwardSquare === null || forwardSquare === undefined) {
      for (const promoPiece of promotionPieces) {
        moves.push(createMove(
          { row, col },
          { row: forwardRow, col },
          null,
          promoPiece,
          false,
          false
        ));
      }
    }
  }

  // Diagonal capture promotions
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (!isInBounds(promotionRow, captureCol)) {
      continue;
    }
    const targetSquare = board[promotionRow][captureCol];
    if (
      targetSquare !== null &&
      targetSquare !== undefined &&
      typeof targetSquare === 'object' &&
      targetSquare.color !== piece.color
    ) {
      for (const promoPiece of promotionPieces) {
        moves.push(createMove(
          { row, col },
          { row: promotionRow, col: captureCol },
          targetSquare,
          promoPiece,
          false,
          false
        ));
      }
    }
  }

  return moves;
}