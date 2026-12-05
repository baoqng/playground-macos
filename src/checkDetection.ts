// bloom-deps:

import { Board, Color, GameState, Move, Piece, PieceType, Position } from './types';
import { cloneBoard, getPieceAt, isInBounds, setPieceAt } from './board';
import {
  getBishopMoves,
  getKingBasicMoves,
  getKnightMoves,
  getPawnMoves,
  getPseudoLegalMoves,
  getQueenMoves,
  getRookMoves,
} from './moveGenBasic';
import { getCastlingMoves, getEnPassantMoves, isPawnPromotion } from './moveGenSpecial';

export function findKing(board: Board, color: Color): Position {
  if (typeof color !== 'string') {
    throw new TypeError('color must be a Color enum value');
  }
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (piece && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`King not found for color: ${color}`);
}

export function isSquareAttacked(board: Board, square: Position, byColor: Color): boolean {
  if (typeof byColor !== 'string') {
    throw new TypeError('byColor must be a Color enum value');
  }
  if (!isInBounds(square)) {
    return false;
  }

  const { row, col } = square;

  // Check pawn attacks
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // Black pawns move downward (increasing row), White pawns move upward (decreasing row)
  // Pawn attack source row: White = row+1, Black = row-1
  if (byColor === Color.White) {
    // White pawns are on higher row numbers, attack upward (toward lower row numbers)
    // A white pawn at (row+1, col±1) attacks square (row, col)
    const attackerRow = row + 1;
    if (isInBounds({ row: attackerRow, col: col - 1 })) {
      const piece = board[attackerRow]?.[col - 1];
      if (piece && piece.type === PieceType.Pawn && piece.color === Color.White) {
        return true;
      }
    }
    if (isInBounds({ row: attackerRow, col: col + 1 })) {
      const piece = board[attackerRow]?.[col + 1];
      if (piece && piece.type === PieceType.Pawn && piece.color === Color.White) {
        return true;
      }
    }
  } else {
    // Black pawns are on lower row numbers, attack downward (toward higher row numbers)
    // A black pawn at (row-1, col±1) attacks square (row, col)
    const attackerRow = row - 1;
    if (isInBounds({ row: attackerRow, col: col - 1 })) {
      const piece = board[attackerRow]?.[col - 1];
      if (piece && piece.type === PieceType.Pawn && piece.color === Color.Black) {
        return true;
      }
    }
    if (isInBounds({ row: attackerRow, col: col + 1 })) {
      const piece = board[attackerRow]?.[col + 1];
      if (piece && piece.type === PieceType.Pawn && piece.color === Color.Black) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds({ row: r, col: c })) {
      const piece = board[r]?.[c];
      if (piece && piece.type === PieceType.Knight && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check rook/queen attacks (horizontal and vertical)
  const rookDirections: [number, number][] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  for (const [dr, dc] of rookDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds({ row: r, col: c })) {
      const piece = board[r]?.[c];
      if (piece) {
        if (piece.color === byColor && (piece.type === PieceType.Rook || piece.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop/queen attacks (diagonal)
  const bishopDirections: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [dr, dc] of bishopDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds({ row: r, col: c })) {
      const piece = board[r]?.[c];
      if (piece) {
        if (piece.color === byColor && (piece.type === PieceType.Bishop || piece.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds({ row: r, col: c })) {
      const piece = board[r]?.[c];
      if (piece && piece.type === PieceType.King && piece.color === byColor) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  if (typeof color !== 'string') {
    throw new TypeError('color must be a Color enum value');
  }
  const kingPos = findKing(board, color);
  const opponentColor = color === Color.White ? Color.Black : Color.White;
  return isSquareAttacked(board, kingPos, opponentColor);
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);
  const { from, to, piece, isEnPassant, isCastling, isPromotion, promotionPiece } = move;

  // Remove piece from source
  setPieceAt(newBoard, from, null);

  // Handle en passant capture
  if (isEnPassant) {
    // The captured pawn is on the same row as the moving pawn's origin, but target column
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
  }

  // Determine the piece to place at destination
  let placedPiece: Piece = piece;
  if (isPromotion) {
    placedPiece = {
      type: promotionPiece ?? PieceType.Queen,
      color: piece.color,
    };
  }

  setPieceAt(newBoard, to, placedPiece);

  // Handle castling: move the rook
  if (isCastling) {
    const isKingside = to.col > from.col;
    const rookRow = from.row;
    if (isKingside) {
      const rookFrom: Position = { row: rookRow, col: 7 };
      const rookTo: Position = { row: rookRow, col: 5 };
      const rook = getPieceAt(newBoard, rookFrom);
      setPieceAt(newBoard, rookFrom, null);
      if (rook) {
        setPieceAt(newBoard, rookTo, rook);
      }
    } else {
      const rookFrom: Position = { row: rookRow, col: 0 };
      const rookTo: Position = { row: rookRow, col: 3 };
      const rook = getPieceAt(newBoard, rookFrom);
      setPieceAt(newBoard, rookFrom, null);
      if (rook) {
        setPieceAt(newBoard, rookTo, rook);
      }
    }
  }

  return newBoard;
}

export function filterLegalMoves(state: GameState, moves: Move[]): Move[] {
  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }

  const { board, currentTurn } = state;

  const legalMoves: Move[] = [];

  for (const move of moves) {
    if (!move || typeof move !== 'object') {
      continue;
    }

    // Guard: reject moves where piece color !== currentTurn
    if (move.piece.color !== currentTurn) {
      continue;
    }

    try {
      const boardAfterMove = applyMoveToBoard(board, move);
      const kingInCheckAfterMove = isKingInCheck(boardAfterMove, currentTurn);
      if (!kingInCheckAfterMove) {
        legalMoves.push(move);
      }
    } catch (err) {
      // Log and rethrow unexpected errors; skip only known non-critical ones
      console.error('Error evaluating move legality:', err);
      throw err;
    }
  }

  return legalMoves;
}

function buildMovesForPiece(state: GameState, pos: Position, piece: Piece): Move[] {
  const { board } = state;
  const moves: Move[] = [];

  // Get pseudo-legal destination squares
  const destinations = getPseudoLegalMoves(board, pos, piece);

  for (const to of destinations) {
    if (!isInBounds(to)) {
      continue;
    }
    const capturedPiece = getPieceAt(board, to);
    const isPromo = isPawnPromotion(piece, to.row);
    const move: Move = {
      from: pos,
      to,
      piece,
      capturedPiece: capturedPiece ?? null,
      isEnPassant: false,
      isCastling: false,
      isPromotion: isPromo,
      promotionPiece: isPromo ? PieceType.Queen : undefined,
    };
    moves.push(move);
  }

  // Add en passant moves for pawns
  if (piece.type === PieceType.Pawn) {
    const epMoves = getEnPassantMoves(state, pos);
    for (const epMove of epMoves) {
      moves.push(epMove);
    }
  }

  return moves;
}

export function getAllLegalMoves(state: GameState, color: Color): Move[] {
  if (typeof color !== 'string') {
    throw new TypeError('color must be a Color enum value');
  }

  const { board } = state;
  const allMoves: Move[] = [];

  // Guard: only generate moves for the current turn's color
  if (color !== state.currentTurn) {
    return [];
  }

  // Collect pseudo-legal moves for all pieces of the given color
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (!piece || piece.color !== color) {
        continue;
      }
      const pos: Position = { row, col };
      const pieceMoves = buildMovesForPiece(state, pos, piece);
      for (const m of pieceMoves) {
        allMoves.push(m);
      }
    }
  }

  // Add castling moves
  try {
    const castlingMoves = getCastlingMoves(state);
    for (const cm of castlingMoves) {
      if (cm.piece.color === color) {
        allMoves.push(cm);
      }
    }
  } catch (err) {
    console.error('Error generating castling moves:', err);
    throw err;
  }

  // Filter out moves that leave own king in check
  const legalMoves = filterLegalMoves(state, allMoves);

  const maxTotal = 1000;
  const total = legalMoves.length;
  if (total <= maxTotal) {
    return legalMoves;
  }

  return legalMoves;
}