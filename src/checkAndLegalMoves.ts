// bloom-deps:

import { Board, Color, Move, Piece, PieceType, Position, Square } from './types';
import { cloneBoard } from './boardSetup';
import { getPseudoLegalMoves } from './moveGeneration';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function isSquareAttackedBy(board: Board, row: number, col: number, attackerColor: Color): boolean {
  // Check pawn attacks (special-cased, not via move generator)
  // CONVENTION: row 0 = Black back rank, row 7 = White back rank
  // White pawns move from high rows to low rows (row 6 -> row 0)
  // Black pawns move from low rows to high rows (row 1 -> row 7)
  if (attackerColor === Color.White) {
    // White pawns attack upward (from row+1 perspective)
    // A white pawn at (row+1, col-1) or (row+1, col+1) attacks (row, col)
    const attackerRow = row + 1; // White pawn attack source row = row+1
    for (const dc of [-1, 1]) {
      const ac = col + dc;
      if (isInBounds(attackerRow, ac)) {
        const sq = board[attackerRow][ac];
        if (sq !== null && sq.type === PieceType.Pawn && sq.color === Color.White) {
          return true;
        }
      }
    }
  } else {
    // Black pawns attack downward (from row-1 perspective)
    // A black pawn at (row-1, col-1) or (row-1, col+1) attacks (row, col)
    const attackerRow = row - 1; // Black pawn attack source row = row-1
    for (const dc of [-1, 1]) {
      const ac = col + dc;
      if (isInBounds(attackerRow, ac)) {
        const sq = board[attackerRow][ac];
        if (sq !== null && sq.type === PieceType.Pawn && sq.color === Color.Black) {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightOffsets) {
    const ar = row + dr;
    const ac = col + dc;
    if (isInBounds(ar, ac)) {
      const sq = board[ar][ac];
      if (sq !== null && sq.type === PieceType.Knight && sq.color === attackerColor) {
        return true;
      }
    }
  }

  // Check diagonal attacks (bishop / queen)
  const diagonalDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirs) {
    let ar = row + dr;
    let ac = col + dc;
    while (isInBounds(ar, ac)) {
      const sq = board[ar][ac];
      if (sq !== null) {
        if (sq.color === attackerColor && (sq.type === PieceType.Bishop || sq.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      ar += dr;
      ac += dc;
    }
  }

  // Check straight attacks (rook / queen)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let ar = row + dr;
    let ac = col + dc;
    while (isInBounds(ar, ac)) {
      const sq = board[ar][ac];
      if (sq !== null) {
        if (sq.color === attackerColor && (sq.type === PieceType.Rook || sq.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      ar += dr;
      ac += dc;
    }
  }

  // Check king attacks
  const kingOffsets = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingOffsets) {
    const ar = row + dr;
    const ac = col + dc;
    if (isInBounds(ar, ac)) {
      const sq = board[ar][ac];
      if (sq !== null && sq.type === PieceType.King && sq.color === attackerColor) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('color must be a valid Color enum value');
  }

  // Find the king
  let kingRow = -1;
  let kingCol = -1;

  outer:
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r]?.[c];
      if (sq !== null && sq !== undefined && sq.type === PieceType.King && sq.color === color) {
        kingRow = r;
        kingCol = c;
        break outer;
      }
    }
  }

  if (kingRow === -1) {
    // King not found — return false per requirement
    return false;
  }

  const opponentColor = color === Color.White ? Color.Black : Color.White;
  return isSquareAttackedBy(board, kingRow, kingCol, opponentColor);
}

export function applyMoveToBoard(board: Board, move: Move): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a valid Move object');
  }

  const { from, to } = move;

  if (
    typeof from !== 'object' || from === null ||
    typeof to !== 'object' || to === null
  ) {
    throw new TypeError('move.from and move.to must be valid Position objects');
  }

  const newBoard = cloneBoard(board);

  const piece = newBoard[from.row][from.col];
  if (piece === null || piece === undefined) {
    throw new Error('No piece at the source position');
  }

  const movedPiece: Piece = { ...piece, hasMoved: true };

  // Handle en passant capture
  if (move.isEnPassant === true) {
    // Remove the captured pawn
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling
  if (move.isCastling === true) {
    // Move king
    newBoard[to.row][to.col] = movedPiece;
    newBoard[from.row][from.col] = null;

    // Move rook
    if (to.col === 6) {
      // King-side castling
      const rook = newBoard[from.row][7];
      if (rook !== null && rook !== undefined) {
        newBoard[from.row][5] = { ...rook, hasMoved: true };
        newBoard[from.row][7] = null;
      }
    } else if (to.col === 2) {
      // Queen-side castling
      const rook = newBoard[from.row][0];
      if (rook !== null && rook !== undefined) {
        newBoard[from.row][3] = { ...rook, hasMoved: true };
        newBoard[from.row][0] = null;
      }
    }

    return newBoard;
  }

  // Handle promotion
  if (move.promotion !== undefined && move.promotion !== null) {
    const promotedPiece: Piece = {
      type: move.promotion,
      color: piece.color,
      hasMoved: true
    };
    newBoard[to.row][to.col] = promotedPiece;
  } else {
    newBoard[to.row][to.col] = movedPiece;
  }

  newBoard[from.row][from.col] = null;

  return newBoard;
}

function generateCastlingMoves(board: Board, position: Position, color: Color): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  const king = board[row]?.[col];
  if (
    king === null ||
    king === undefined ||
    king.type !== PieceType.King ||
    king.color !== color ||
    king.hasMoved === true
  ) {
    return moves;
  }

  const opponentColor = color === Color.White ? Color.Black : Color.White;

  // King must not currently be in check
  if (isSquareAttackedBy(board, row, col, opponentColor)) {
    return moves;
  }

  // King-side castling (col 4 -> col 6, rook at col 7)
  const kingSideRook = board[row]?.[7];
  if (
    kingSideRook !== null &&
    kingSideRook !== undefined &&
    kingSideRook.type === PieceType.Rook &&
    kingSideRook.color === color &&
    kingSideRook.hasMoved === false
  ) {
    // Squares between king and rook must be empty: col 5 and col 6
    const col5Empty = board[row]?.[5] === null;
    const col6Empty = board[row]?.[6] === null;

    if (col5Empty && col6Empty) {
      // King must not pass through or land on attacked squares
      const col5Safe = !isSquareAttackedBy(board, row, 5, opponentColor);
      const col6Safe = !isSquareAttackedBy(board, row, 6, opponentColor);

      if (col5Safe && col6Safe) {
        moves.push({
          from: { row, col },
          to: { row, col: 6 },
          isCastling: true
        });
      }
    }
  }

  // Queen-side castling (col 4 -> col 2, rook at col 0)
  const queenSideRook = board[row]?.[0];
  if (
    queenSideRook !== null &&
    queenSideRook !== undefined &&
    queenSideRook.type === PieceType.Rook &&
    queenSideRook.color === color &&
    queenSideRook.hasMoved === false
  ) {
    // Squares between king and rook must be empty: col 1, col 2, col 3
    const col1Empty = board[row]?.[1] === null;
    const col2Empty = board[row]?.[2] === null;
    const col3Empty = board[row]?.[3] === null;

    if (col1Empty && col2Empty && col3Empty) {
      // King must not pass through or land on attacked squares: col 3 and col 2
      const col3Safe = !isSquareAttackedBy(board, row, 3, opponentColor);
      const col2Safe = !isSquareAttackedBy(board, row, 2, opponentColor);

      if (col3Safe && col2Safe) {
        moves.push({
          from: { row, col },
          to: { row, col: 2 },
          isCastling: true
        });
      }
    }
  }

  return moves;
}

export function getLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a valid Position object');
  }
  if (
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position.row and position.col must be numbers');
  }

  const { row, col } = position;

  if (!isInBounds(row, col)) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  const piece = board[row]?.[col];
  if (piece === null || piece === undefined) {
    return [];
  }

  const color = piece.color;

  // Get pseudo-legal moves from move generator
  let pseudoLegalMoves: Move[] = [];
  try {
    pseudoLegalMoves = getPseudoLegalMoves(board, position, enPassantTarget);
  } catch (err) {
    // Log and rethrow — never swallow errors silently
    console.error('Error getting pseudo-legal moves:', err);
    throw err;
  }

  // Add castling moves for the king (requires check detection)
  if (piece.type === PieceType.King) {
    const castlingMoves = generateCastlingMoves(board, position, color);
    pseudoLegalMoves = [...pseudoLegalMoves, ...castlingMoves];
  }

  // Filter moves that leave the king in check
  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    let boardAfterMove: Board;
    try {
      boardAfterMove = applyMoveToBoard(board, move);
    } catch (err) {
      // Log and rethrow — never swallow errors silently
      console.error('Error applying move to board during legal move filtering:', err);
      throw err;
    }

    // Check if own king is in check after the move
    const kingInCheck = isKingInCheck(boardAfterMove, color);
    if (!kingInCheck) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}