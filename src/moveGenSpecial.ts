import { Color, PieceType, Position, Piece, Board, Move, GameState } from './types';
import { getPieceAt, isInBounds, cloneBoard, setPieceAt } from './board';
import { getPseudoLegalMoves } from './moveGenBasic';

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
// Black occupies rows 0-1, White occupies rows 6-7

function isSquareAttackedBy(board: Board, pos: Position, attackerColor: Color): boolean {
  // Special-case pawn diagonal attacks; don't rely on move generator for pawn captures
  if (attackerColor === Color.White) {
    // White pawns attack upward (from higher row index to lower)
    // A white pawn at (pos.row + 1) attacks diagonally to (pos.row, pos.col \u00b1 1)
    const pawnSourceRow = pos.row + 1;
    if (isInBounds({ row: pawnSourceRow, col: pos.col - 1 })) {
      const p = getPieceAt(board, { row: pawnSourceRow, col: pos.col - 1 });
      if (p !== null && typeof p === 'object' && p.type === PieceType.Pawn && p.color === Color.White) {
        return true;
      }
    }
    if (isInBounds({ row: pawnSourceRow, col: pos.col + 1 })) {
      const p = getPieceAt(board, { row: pawnSourceRow, col: pos.col + 1 });
      if (p !== null && typeof p === 'object' && p.type === PieceType.Pawn && p.color === Color.White) {
        return true;
      }
    }
  } else {
    // Black pawns attack downward (from lower row index to higher)
    // A black pawn at (pos.row - 1) attacks diagonally to (pos.row, pos.col \u00b1 1)
    const pawnSourceRow = pos.row - 1;
    if (isInBounds({ row: pawnSourceRow, col: pos.col - 1 })) {
      const p = getPieceAt(board, { row: pawnSourceRow, col: pos.col - 1 });
      if (p !== null && typeof p === 'object' && p.type === PieceType.Pawn && p.color === Color.Black) {
        return true;
      }
    }
    if (isInBounds({ row: pawnSourceRow, col: pos.col + 1 })) {
      const p = getPieceAt(board, { row: pawnSourceRow, col: pos.col + 1 });
      if (p !== null && typeof p === 'object' && p.type === PieceType.Pawn && p.color === Color.Black) {
        return true;
      }
    }
  }

  // Check all other pieces
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = getPieceAt(board, { row: r, col: c });
      if (piece === null || typeof piece !== 'object') continue;
      if (piece.color !== attackerColor) continue;
      if (piece.type === PieceType.Pawn) continue; // already handled above

      const moves = getPseudoLegalMoves(board, { row: r, col: c }, piece);
      if (Array.isArray(moves)) {
        for (const m of moves) {
          if (m.row === pos.row && m.col === pos.col) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

function findKing(board: Board, color: Color): Position | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = getPieceAt(board, { row: r, col: c });
      if (piece !== null && typeof piece === 'object' && piece.type === PieceType.King && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

function wouldLeaveKingInCheck(state: GameState, move: Move): boolean {
  const { board, currentTurn } = state;
  const testBoard = cloneBoard(board);

  if (move.isEnPassant === true && state.enPassantTarget !== null) {
    // The captured pawn is on the same row as the moving pawn, in the target column
    const capturedPawnRow = move.from.row;
    setPieceAt(testBoard, { row: capturedPawnRow, col: move.to.col }, null);
  }

  setPieceAt(testBoard, move.to, move.piece);
  setPieceAt(testBoard, move.from, null);

  const kingPos = findKing(testBoard, currentTurn);
  // If there's no king on the board (e.g., partial test board), assume move is safe
  if (kingPos === null) return false;

  const opponentColor = currentTurn === Color.White ? Color.Black : Color.White;
  return isSquareAttackedBy(testBoard, kingPos, opponentColor);
}

export function getEnPassantMoves(state: GameState, pos: Position): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a Position object');
  }

  const { board, enPassantTarget, currentTurn } = state;

  if (enPassantTarget === null || enPassantTarget === undefined) return [];

  const piece = getPieceAt(board, pos);
  if (piece === null || typeof piece !== 'object') return [];
  if (piece.type !== PieceType.Pawn) return [];
  if (piece.color !== currentTurn) return [];

  const moves: Move[] = [];

  // White pawns move upward (decreasing row). En passant target is behind the captured pawn.
  // For white: pawn is at row 3, en passant target is at row 2
  // For black: pawn is at row 4, en passant target is at row 5
  if (piece.color === Color.White) {
    // White pawn captures upward diagonally: to row pos.row - 1
    if (enPassantTarget.row !== pos.row - 1) return [];
  } else {
    // Black pawn captures downward diagonally: to row pos.row + 1
    if (enPassantTarget.row !== pos.row + 1) return [];
  }

  // Check that the en passant target is diagonally adjacent
  const colDiff = Math.abs(enPassantTarget.col - pos.col);
  if (colDiff !== 1) return [];

  // The captured pawn is on the same row as the moving pawn, in the target column
  const capturedPawnRow = pos.row; // same row as capturing pawn
  const capturedPawnPos: Position = { row: capturedPawnRow, col: enPassantTarget.col };
  const capturedPawn = getPieceAt(board, capturedPawnPos);

  if (capturedPawn === null || typeof capturedPawn !== 'object') return [];
  if (capturedPawn.type !== PieceType.Pawn) return [];
  if (capturedPawn.color === piece.color) return [];

  const move: Move = {
    from: { row: pos.row, col: pos.col },
    to: { row: enPassantTarget.row, col: enPassantTarget.col },
    piece,
    capturedPiece: capturedPawn,
    isEnPassant: true,
  };

  // Validate that this move doesn't leave the king in check
  if (!wouldLeaveKingInCheck(state, move)) {
    moves.push(move);
  }

  return moves;
}

export function getCastlingMoves(state: GameState): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }

  const { board, currentTurn, castlingRights } = state;
  const moves: Move[] = [];

  const opponentColor = currentTurn === Color.White ? Color.Black : Color.White;

  // White: king on row 7, col 4; Black: king on row 0, col 4
  const kingRow = currentTurn === Color.White ? 7 : 0;
  const kingCol = 4;

  const king = getPieceAt(board, { row: kingRow, col: kingCol });
  if (king === null || typeof king !== 'object') return [];
  if (king.type !== PieceType.King || king.color !== currentTurn) return [];

  // King must not currently be in check
  // Check via isCheck flag on state first, then fall back to attack detection
  if ((state as any).isCheck === true) {
    return [];
  }
  if (isSquareAttackedBy(board, { row: kingRow, col: kingCol }, opponentColor)) {
    return [];
  }

  const kingsidePiece: Piece = { type: PieceType.King, color: currentTurn };

  // Kingside castling
  const canCastleKingside = currentTurn === Color.White
    ? castlingRights.whiteKingside
    : castlingRights.blackKingside;

  if (canCastleKingside) {
    const rookPos: Position = { row: kingRow, col: 7 };
    const rook = getPieceAt(board, rookPos);

    if (
      rook !== null &&
      typeof rook === 'object' &&
      rook.type === PieceType.Rook &&
      rook.color === currentTurn
    ) {
      // Squares between king and rook (cols 5 and 6) must be empty
      const f1 = getPieceAt(board, { row: kingRow, col: 5 });
      const g1 = getPieceAt(board, { row: kingRow, col: 6 });

      if (f1 === null && g1 === null) {
        // King must not pass through or land on attacked squares (cols 5 and 6)
        const passThrough1 = { row: kingRow, col: 5 };
        const passThrough2 = { row: kingRow, col: 6 };

        const col5Attacked = isSquareAttackedBy(board, passThrough1, opponentColor);
        const col6Attacked = isSquareAttackedBy(board, passThrough2, opponentColor);

        if (!col5Attacked && !col6Attacked) {
          const castlingMove: Move = {
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 6 },
            piece: kingsidePiece,
            isCastling: true,
          };

          // Simulate the castling and verify king is not in check after
          const testBoard = cloneBoard(board);
          setPieceAt(testBoard, { row: kingRow, col: 6 }, king);
          setPieceAt(testBoard, { row: kingRow, col: kingCol }, null);
          setPieceAt(testBoard, { row: kingRow, col: 5 }, rook);
          setPieceAt(testBoard, rookPos, null);

          const kingFinalPos = findKing(testBoard, currentTurn);
          if (kingFinalPos !== null && !isSquareAttackedBy(testBoard, kingFinalPos, opponentColor)) {
            moves.push(castlingMove);
          }
        }
      }
    }
  }

  // Queenside castling
  const canCastleQueenside = currentTurn === Color.White
    ? castlingRights.whiteQueenside
    : castlingRights.blackQueenside;

  if (canCastleQueenside) {
    const rookPos: Position = { row: kingRow, col: 0 };
    const rook = getPieceAt(board, rookPos);

    if (
      rook !== null &&
      typeof rook === 'object' &&
      rook.type === PieceType.Rook &&
      rook.color === currentTurn
    ) {
      // Squares between king and rook (cols 1, 2, 3) must be empty
      const b1 = getPieceAt(board, { row: kingRow, col: 1 });
      const c1 = getPieceAt(board, { row: kingRow, col: 2 });
      const d1 = getPieceAt(board, { row: kingRow, col: 3 });

      if (b1 === null && c1 === null && d1 === null) {
        // King passes through cols 3 and 2 (lands on col 2)
        const passThrough1 = { row: kingRow, col: 3 };
        const passThrough2 = { row: kingRow, col: 2 };

        const col3Attacked = isSquareAttackedBy(board, passThrough1, opponentColor);
        const col2Attacked = isSquareAttackedBy(board, passThrough2, opponentColor);

        if (!col3Attacked && !col2Attacked) {
          const castlingMove: Move = {
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 2 },
            piece: kingsidePiece,
            isCastling: true,
          };

          // Simulate the castling and verify king is not in check after
          const testBoard = cloneBoard(board);
          setPieceAt(testBoard, { row: kingRow, col: 2 }, king);
          setPieceAt(testBoard, { row: kingRow, col: kingCol }, null);
          setPieceAt(testBoard, { row: kingRow, col: 3 }, rook);
          setPieceAt(testBoard, rookPos, null);

          const kingFinalPos = findKing(testBoard, currentTurn);
          if (kingFinalPos !== null && !isSquareAttackedBy(testBoard, kingFinalPos, opponentColor)) {
            moves.push(castlingMove);
          }
        }
      }
    }
  }

  return moves;
}

export function isPawnPromotion(piece: Piece, toRow: number): boolean {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a Piece object');
  }
  if (typeof toRow !== 'number') {
    throw new TypeError('toRow must be a number');
  }

  if (piece.type !== PieceType.Pawn) return false;

  // row 0 = rank 8 (Black back rank / White promotion rank)
  // row 7 = rank 1 (White back rank / Black promotion rank)
  if (piece.color === Color.White) {
    return toRow === 0;
  } else {
    return toRow === 7;
  }
}