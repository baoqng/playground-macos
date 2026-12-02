import {
  BoardState,
  Position,
  Color,
  Move,
  MoveType,
  PieceType,
  Piece,
  CastlingRights,
} from './types';
import { getPieceAt, isInBounds, cloneBoard } from './board';
import { isSquareAttacked, isKingInCheck } from './checkDetection';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function normalizePosition(pos: unknown): Position {
  if (pos === null || pos === undefined) {
    throw new TypeError('Position must not be null or undefined');
  }
  if (typeof pos !== 'object') {
    throw new TypeError(`Position must be an object, got ${typeof pos}`);
  }
  const p = pos as Record<string, unknown>;
  if (typeof p['row'] !== 'number' || typeof p['col'] !== 'number') {
    throw new TypeError('Position must have numeric row and col fields');
  }
  return { row: p['row'], col: p['col'] };
}

function validateBoardState(board: BoardState): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2-D array');
  }
  if (board.length !== 8) {
    throw new Error(`board must have 8 rows, got ${board.length}`);
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error(`board row ${r} must have 8 columns`);
    }
  }
}

function validateColor(color: unknown): void {
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError(
      `color must be Color.White or Color.Black, got ${String(color)}`
    );
  }
}

function validateCastlingRights(rights: unknown): void {
  if (rights === null || rights === undefined || typeof rights !== 'object') {
    throw new TypeError('castlingRights must be an object');
  }
  const r = rights as Record<string, unknown>;
  const fields = [
    'whiteKingside',
    'whiteQueenside',
    'blackKingside',
    'blackQueenside',
  ];
  for (const field of fields) {
    if (typeof r[field] !== 'boolean') {
      throw new TypeError(
        `castlingRights.${field} must be a boolean, got ${typeof r[field]}`
      );
    }
  }
}

function validateMove(move: unknown): void {
  if (move === null || move === undefined || typeof move !== 'object') {
    throw new TypeError('move must be an object');
  }
  const m = move as Record<string, unknown>;
  if (!m['from'] || typeof m['from'] !== 'object') {
    throw new TypeError('move.from must be a Position object');
  }
  if (!m['to'] || typeof m['to'] !== 'object') {
    throw new TypeError('move.to must be a Position object');
  }
  if (!m['piece'] || typeof m['piece'] !== 'object') {
    throw new TypeError('move.piece must be a Piece object');
  }
  normalizePosition(m['from']);
  normalizePosition(m['to']);
}

function getOpponentColor(color: Color): Color {
  return color === Color.White ? Color.Black : Color.White;
}

function applyMoveToBoard(board: BoardState, move: Move): BoardState {
  const next = cloneBoard(board);
  const { from, to, moveType } = move;

  const movingPiece: Piece = { ...move.piece, hasMoved: true };

  next[from.row][from.col] = null;
  next[to.row][to.col] = movingPiece;

  if (moveType === MoveType.EnPassant) {
    // Remove the captured pawn from its actual square
    const capturedRow = from.row;
    const capturedCol = to.col;
    next[capturedRow][capturedCol] = null;
  }

  return next;
}

function findKingOnBoard(board: BoardState, color: Color): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === PieceType.King && piece.color === color) {
        return true;
      }
    }
  }
  return false;
}

function wouldLeaveKingInCheck(
  board: BoardState,
  move: Move,
  color: Color
): boolean {
  const nextBoard = applyMoveToBoard(board, move);
  // If there's no king on the board (e.g. test boards without kings),
  // we can't be in check, so just return false.
  if (!findKingOnBoard(nextBoard, color)) {
    return false;
  }
  return isKingInCheck(nextBoard, color);
}

// ---------------------------------------------------------------------------
// En passant
// ---------------------------------------------------------------------------

export function getEnPassantMoves(
  board: BoardState,
  pos: Position,
  color: Color,
  enPassantTarget: Position | null
): Move[] {
  try {
    validateBoardState(board);
    const normalizedPos = normalizePosition(pos);
    validateColor(color);

    if (enPassantTarget === null || enPassantTarget === undefined) {
      return [];
    }

    const normalizedTarget = normalizePosition(enPassantTarget);

    const piece = getPieceAt(board, normalizedPos);
    if (!piece) {
      return [];
    }
    if (piece.type !== PieceType.Pawn || piece.color !== color) {
      return [];
    }

    // For white pawns, they must be on row 3 (0-indexed) to capture en passant
    // For black pawns, they must be on row 4
    const expectedRow = color === Color.White ? 3 : 4;
    if (normalizedPos.row !== expectedRow) {
      return [];
    }

    const moves: Move[] = [];

    // The en passant target square is the square the capturing pawn lands on.
    // Check if our pawn is adjacent (col differs by 1) and the target row is correct.
    const targetRow =
      color === Color.White
        ? normalizedPos.row - 1
        : normalizedPos.row + 1;

    if (normalizedTarget.row !== targetRow) {
      return [];
    }

    const colDiff = normalizedTarget.col - normalizedPos.col;
    if (colDiff !== 1 && colDiff !== -1) {
      return [];
    }

    const targetCol = normalizedTarget.col;

    if (!isInBounds({ row: targetRow, col: targetCol })) {
      return [];
    }

    // The captured pawn is on the same row as the moving pawn, at the target col
    const capturedPawnPos: Position = {
      row: normalizedPos.row,
      col: targetCol,
    };
    const capturedPawn = getPieceAt(board, capturedPawnPos);

    if (
      capturedPawn &&
      capturedPawn.type === PieceType.Pawn &&
      capturedPawn.color === getOpponentColor(color)
    ) {
      const move: Move = {
        from: { ...normalizedPos },
        to: { row: targetRow, col: targetCol },
        piece: { ...piece },
        capturedPiece: capturedPawn,
        moveType: MoveType.EnPassant,
      };

      if (!wouldLeaveKingInCheck(board, move, color)) {
        moves.push(move);
      }
    }

    return moves;
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('getEnPassantMoves failed', { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Castling
// ---------------------------------------------------------------------------

export function getCastlingMoves(
  board: BoardState,
  color: Color,
  castlingRights: CastlingRights
): Move[] {
  try {
    validateBoardState(board);
    validateColor(color);
    validateCastlingRights(castlingRights);

    const moves: Move[] = [];

    // King must not currently be in check
    if (isKingInCheck(board, color)) {
      return [];
    }

    const kingRow = color === Color.White ? 7 : 0;
    const kingCol = 4;
    const kingPos: Position = { row: kingRow, col: kingCol };
    const king = getPieceAt(board, kingPos);

    if (!king || king.type !== PieceType.King || king.color !== color) {
      return [];
    }
    if (king.hasMoved) {
      return [];
    }

    const opponent = getOpponentColor(color);

    // --- Kingside castling ---
    const kingsideRight =
      color === Color.White
        ? castlingRights.whiteKingside
        : castlingRights.blackKingside;

    if (kingsideRight) {
      const rookCol = 7;
      const rookPos: Position = { row: kingRow, col: rookCol };
      const rook = getPieceAt(board, rookPos);

      if (
        rook &&
        rook.type === PieceType.Rook &&
        rook.color === color &&
        !rook.hasMoved
      ) {
        // Squares between king and rook (cols 5, 6) must be empty
        const pathClear =
          getPieceAt(board, { row: kingRow, col: 5 }) === null &&
          getPieceAt(board, { row: kingRow, col: 6 }) === null;

        if (pathClear) {
          // King must not pass through or land on attacked squares
          const kingsidePath = [
            { row: kingRow, col: 5 },
            { row: kingRow, col: 6 },
          ];
          const pathSafe = kingsidePath.every(
            (sq) => !isSquareAttacked(board, sq, opponent)
          );

          if (pathSafe) {
            const move: Move = {
              from: { ...kingPos },
              to: { row: kingRow, col: 6 },
              piece: { ...king },
              capturedPiece: null,
              moveType: MoveType.CastleKingside,
            };

            if (!wouldLeaveKingInCheck(board, move, color)) {
              moves.push(move);
            }
          }
        }
      }
    }

    // --- Queenside castling ---
    const queensideRight =
      color === Color.White
        ? castlingRights.whiteQueenside
        : castlingRights.blackQueenside;

    if (queensideRight) {
      const rookCol = 0;
      const rookPos: Position = { row: kingRow, col: rookCol };
      const rook = getPieceAt(board, rookPos);

      if (
        rook &&
        rook.type === PieceType.Rook &&
        rook.color === color &&
        !rook.hasMoved
      ) {
        // Squares between king and rook (cols 1, 2, 3) must be empty
        const pathClear =
          getPieceAt(board, { row: kingRow, col: 1 }) === null &&
          getPieceAt(board, { row: kingRow, col: 2 }) === null &&
          getPieceAt(board, { row: kingRow, col: 3 }) === null;

        if (pathClear) {
          // King passes through cols 3 and 2; both must not be attacked
          const queensidePath = [
            { row: kingRow, col: 3 },
            { row: kingRow, col: 2 },
          ];
          const pathSafe = queensidePath.every(
            (sq) => !isSquareAttacked(board, sq, opponent)
          );

          if (pathSafe) {
            const move: Move = {
              from: { ...kingPos },
              to: { row: kingRow, col: 2 },
              piece: { ...king },
              capturedPiece: null,
              moveType: MoveType.CastleQueenside,
            };

            if (!wouldLeaveKingInCheck(board, move, color)) {
              moves.push(move);
            }
          }
        }
      }
    }

    return moves;
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('getCastlingMoves failed', { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Pawn promotion
// ---------------------------------------------------------------------------

export function isPromotionMove(move: Move): boolean {
  try {
    validateMove(move);

    const { piece, to } = move;
    if (piece.type !== PieceType.Pawn) {
      return false;
    }

    const promotionRow = piece.color === Color.White ? 0 : 7;
    return to.row === promotionRow;
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('isPromotionMove failed', { cause: error });
  }
}

export function applyPromotion(move: Move): Move {
  try {
    validateMove(move);

    if (!isPromotionMove(move)) {
      return { ...move };
    }

    const promotedMove: Move = {
      ...move,
      moveType: MoveType.Promotion,
      promotionPiece: PieceType.Queen,
      piece: { ...move.piece },
    };

    return promotedMove;
  } catch (error) {
    if (error instanceof TypeError || error instanceof Error) {
      throw error;
    }
    throw new Error('applyPromotion failed', { cause: error });
  }
}