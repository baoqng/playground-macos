// bloom-deps:

import { Color, PieceType, Piece, Position, Move, BoardState, GameState } from './types';
import { cloneBoard } from './boardSetup';

// ─── helpers ────────────────────────────────────────────────────────────────

function isOnBoard(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function getPiece(board: BoardState, pos: Position): Piece | null {
  if (!isOnBoard(pos.row, pos.col)) return null;
  return board[pos.row][pos.col];
}

function isSquareAttacked(board: BoardState, pos: Position, byColor: Color): boolean {
  const { row, col } = pos;

  // Pawn attacks — special-cased, not via move generator
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawns sit at higher row numbers and attack upward (toward row 0),
  // Black pawns sit at lower row numbers and attack downward (toward row 7).
  if (byColor === Color.White) {
    // White pawn attack source row: row + 1 (pawn is one rank below target on screen)
    const srcRow = row + 1;
    if (isOnBoard(srcRow, col - 1)) {
      const p = board[srcRow][col - 1];
      if (p && p.type === PieceType.Pawn && p.color === Color.White) return true;
    }
    if (isOnBoard(srcRow, col + 1)) {
      const p = board[srcRow][col + 1];
      if (p && p.type === PieceType.Pawn && p.color === Color.White) return true;
    }
  } else {
    // Black pawn attack source row: row - 1 (pawn is one rank above target on screen)
    const srcRow = row - 1;
    if (isOnBoard(srcRow, col - 1)) {
      const p = board[srcRow][col - 1];
      if (p && p.type === PieceType.Pawn && p.color === Color.Black) return true;
    }
    if (isOnBoard(srcRow, col + 1)) {
      const p = board[srcRow][col + 1];
      if (p && p.type === PieceType.Pawn && p.color === Color.Black) return true;
    }
  }

  // Knight attacks
  const knightDeltas: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightDeltas) {
    const r = row + dr;
    const c = col + dc;
    if (isOnBoard(r, c)) {
      const p = board[r][c];
      if (p && p.color === byColor && p.type === PieceType.Knight) return true;
    }
  }

  // Bishop / Queen diagonal attacks
  const diagDirs: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isOnBoard(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === PieceType.Bishop || p.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Rook / Queen straight attacks
  const straightDirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isOnBoard(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === PieceType.Rook || p.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // King attacks
  for (const [dr, dc] of [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ] as [number, number][]) {
    const r = row + dr;
    const c = col + dc;
    if (isOnBoard(r, c)) {
      const p = board[r][c];
      if (p && p.color === byColor && p.type === PieceType.King) return true;
    }
  }

  return false;
}

function isKingInCheck(board: BoardState, kingColor: Color): boolean {
  // Find king
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === PieceType.King && p.color === kingColor) {
        const opponentColor = kingColor === Color.White ? Color.Black : Color.White;
        return isSquareAttacked(board, { row: r, col: c }, opponentColor);
      }
    }
  }
  // King not found after simulated move → return false per requirement
  return false;
}

function applyMoveToBoard(board: BoardState, move: Move): BoardState {
  const newBoard = cloneBoard(board);
  const { from, to, piece } = move;

  newBoard[from.row][from.col] = null;
  newBoard[to.row][to.col] = piece;

  if (move.isEnPassant && move.captured) {
    // Remove the captured pawn from its actual square (same row as 'from', col of 'to')
    newBoard[from.row][to.col] = null;
  }

  return newBoard;
}

// ─── castling ───────────────────────────────────────────────────────────────

export function getCastlingMoves(state: GameState): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('getCastlingMoves: state must be a GameState object');
  }

  const { board, turn, castlingRights } = state;
  const moves: Move[] = [];

  // CONVENTION: row 0 = Black back rank, row 7 = White back rank
  const kingRow = turn === Color.White ? 7 : 0;
  const kingCol = 4;

  const king = getPiece(board, { row: kingRow, col: kingCol });
  if (!king || king.type !== PieceType.King || king.color !== turn) {
    return moves;
  }

  const opponentColor = turn === Color.White ? Color.Black : Color.White;

  // King must not currently be in check
  if (isSquareAttacked(board, { row: kingRow, col: kingCol }, opponentColor)) {
    return moves;
  }

  const kingsideRight = turn === Color.White ? castlingRights.whiteKingside : castlingRights.blackKingside;
  const queensideRight = turn === Color.White ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  // Kingside castling: king moves to col 6, rook from col 7 to col 5
  if (kingsideRight) {
    const rookPos: Position = { row: kingRow, col: 7 };
    const rook = getPiece(board, rookPos);
    if (rook && rook.type === PieceType.Rook && rook.color === turn) {
      // Squares between king (col4) and rook (col7): col5, col6 must be empty
      const between = [
        board[kingRow][5],
        board[kingRow][6],
      ];
      if (between[0] === null && between[1] === null) {
        // King must not pass through or land on attacked squares: col5, col6
        const passThrough5 = isSquareAttacked(board, { row: kingRow, col: 5 }, opponentColor);
        const passThrough6 = isSquareAttacked(board, { row: kingRow, col: 6 }, opponentColor);
        if (!passThrough5 && !passThrough6) {
          moves.push({
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 6 },
            piece: king,
            isCastling: true,
            castlingSide: 'kingside',
          });
        }
      }
    }
  }

  // Queenside castling: king moves to col 2, rook from col 0 to col 3
  if (queensideRight) {
    const rookPos: Position = { row: kingRow, col: 0 };
    const rook = getPiece(board, rookPos);
    if (rook && rook.type === PieceType.Rook && rook.color === turn) {
      // Squares between king (col4) and rook (col0): col1, col2, col3 must be empty
      const between = [
        board[kingRow][1],
        board[kingRow][2],
        board[kingRow][3],
      ];
      if (between[0] === null && between[1] === null && between[2] === null) {
        // King passes through col3 and lands on col2 — both must not be attacked
        const passThrough3 = isSquareAttacked(board, { row: kingRow, col: 3 }, opponentColor);
        const passThrough2 = isSquareAttacked(board, { row: kingRow, col: 2 }, opponentColor);
        if (!passThrough3 && !passThrough2) {
          moves.push({
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 2 },
            piece: king,
            isCastling: true,
            castlingSide: 'queenside',
          });
        }
      }
    }
  }

  return moves;
}

// ─── en passant ─────────────────────────────────────────────────────────────

export function getEnPassantMoves(state: GameState, position: Position): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('getEnPassantMoves: state must be a GameState object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('getEnPassantMoves: position must be a Position object');
  }

  const { board, turn, enPassantTarget } = state;
  const moves: Move[] = [];

  if (!enPassantTarget) return moves;

  const { row, col } = position;
  const piece = getPiece(board, position);

  if (!piece || piece.type !== PieceType.Pawn || piece.color !== turn) {
    return moves;
  }

  // Guard: reject moves where piece color !== currentTurn
  if (piece.color !== turn) return moves;

  // CONVENTION: White occupies rows 6-7, Black occupies rows 0-1.
  // White pawns move toward row 0 (direction = -1), Black pawns move toward row 7 (direction = +1).
  const direction = turn === Color.White ? -1 : 1;

  // En passant: pawn must be on correct rank
  // White must be on row 3 (rank 5), Black must be on row 4 (rank 4)
  const enPassantSourceRow = turn === Color.White ? 3 : 4;
  if (row !== enPassantSourceRow) return moves;

  // The en passant target square is where the capturing pawn lands
  const targetRow = enPassantTarget.row;
  const targetCol = enPassantTarget.col;

  // Verify the target square is diagonally forward
  if (targetRow !== row + direction) return moves;
  if (Math.abs(targetCol - col) !== 1) return moves;

  // The captured pawn is on the same row as the capturing pawn, at targetCol
  const capturedPawnPos: Position = { row, col: targetCol };
  const capturedPawn = getPiece(board, capturedPawnPos);

  if (!capturedPawn || capturedPawn.type !== PieceType.Pawn || capturedPawn.color === turn) {
    return moves;
  }

  const enPassantMove: Move = {
    from: { row, col },
    to: { row: targetRow, col: targetCol },
    piece,
    captured: capturedPawn,
    isEnPassant: true,
  };

  // Verify move doesn't leave own king in check
  const boardAfter = applyMoveToBoard(board, enPassantMove);
  if (!isKingInCheck(boardAfter, turn)) {
    moves.push(enPassantMove);
  }

  return moves;
}

// ─── promotion ──────────────────────────────────────────────────────────────

export function addPromotionMoves(moves: Move[]): Move[] {
  if (!Array.isArray(moves)) {
    throw new TypeError('addPromotionMoves: moves must be an array');
  }

  const result: Move[] = [];
  const promotionPieces: PieceType[] = [
    PieceType.Queen,
    PieceType.Rook,
    PieceType.Bishop,
    PieceType.Knight,
  ];

  for (const move of moves) {
    if (!move || typeof move !== 'object') continue;

    const { piece, to } = move;
    if (!piece || !to) {
      result.push(move);
      continue;
    }

    // CONVENTION: row 0 = Black back rank (White promotes here), row 7 = White back rank (Black promotes here)
    const isWhitePromotion = piece.color === Color.White && to.row === 0;
    const isBlackPromotion = piece.color === Color.Black && to.row === 7;
    const isPromotionMove = piece.type === PieceType.Pawn && (isWhitePromotion || isBlackPromotion);

    if (isPromotionMove) {
      for (const promotionPiece of promotionPieces) {
        result.push({
          ...move,
          isPromotion: true,
          promotionPiece,
        });
      }
    } else {
      result.push(move);
    }
  }

  return result;
}

// ─── combined ───────────────────────────────────────────────────────────────

export function getSpecialMoves(state: GameState, position: Position): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('getSpecialMoves: state must be a GameState object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('getSpecialMoves: position must be a Position object');
  }

  const { board, turn } = state;
  const piece = getPiece(board, position);

  if (!piece || piece.color !== turn) return [];

  const specialMoves: Move[] = [];

  // Castling (only for King)
  if (piece.type === PieceType.King) {
    const castlingMoves = getCastlingMoves(state);
    // Only include castling moves originating from this position
    for (const m of castlingMoves) {
      if (m.from.row === position.row && m.from.col === position.col) {
        specialMoves.push(m);
      }
    }
  }

  // En passant (only for Pawn)
  if (piece.type === PieceType.Pawn) {
    const epMoves = getEnPassantMoves(state, position);
    specialMoves.push(...epMoves);
  }

  return specialMoves;
}