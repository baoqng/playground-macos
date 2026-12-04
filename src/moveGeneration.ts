// bloom-deps:
import { Color, PieceType, GameState, Position, Move, Board, Piece } from './types';

const BOARD_SIZE = 8;

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function getPiece(board: Board, row: number, col: number): Piece | null {
  if (!inBounds(row, col)) return null;
  return board[row][col];
}

function isEnemy(piece: Piece | null, color: Color): boolean {
  return piece !== null && piece.color !== color;
}

function isEmpty(board: Board, row: number, col: number): boolean {
  if (!inBounds(row, col)) return false;
  return board[row][col] === null;
}

function makeMoveBasic(from: Position, to: Position): Move {
  return { from, to };
}

function generatePawnMoves(state: GameState, pos: Position): Move[] {
  const { board, enPassantTarget } = state;
  const { row, col } = pos;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== PieceType.Pawn) return [];

  const moves: Move[] = [];
  const color = piece.color;

  // White pawns move from row 6 toward row 0 (decreasing row index)
  // Black pawns move from row 1 toward row 7 (increasing row index)
  const direction = color === Color.White ? -1 : 1;
  const startRow = color === Color.White ? 6 : 1;
  const promotionRow = color === Color.White ? 0 : 7;

  const forwardRow = row + direction;

  // Single advance
  if (inBounds(forwardRow, col) && isEmpty(board, forwardRow, col)) {
    if (forwardRow === promotionRow) {
      // Promotion
      moves.push({ from: pos, to: { row: forwardRow, col }, promotion: PieceType.Queen });
      moves.push({ from: pos, to: { row: forwardRow, col }, promotion: PieceType.Rook });
      moves.push({ from: pos, to: { row: forwardRow, col }, promotion: PieceType.Bishop });
      moves.push({ from: pos, to: { row: forwardRow, col }, promotion: PieceType.Knight });
    } else {
      moves.push(makeMoveBasic(pos, { row: forwardRow, col }));
    }

    // Double advance from starting rank
    if (row === startRow) {
      const doubleRow = row + 2 * direction;
      if (inBounds(doubleRow, col) && isEmpty(board, doubleRow, col)) {
        moves.push(makeMoveBasic(pos, { row: doubleRow, col }));
      }
    }
  }

  // Diagonal captures
  for (const dcol of [-1, 1]) {
    const captureCol = col + dcol;
    const captureRow = forwardRow;
    if (!inBounds(captureRow, captureCol)) continue;
    const target = getPiece(board, captureRow, captureCol);
    if (target !== null && isEnemy(target, color)) {
      if (captureRow === promotionRow) {
        moves.push({ from: pos, to: { row: captureRow, col: captureCol }, promotion: PieceType.Queen });
        moves.push({ from: pos, to: { row: captureRow, col: captureCol }, promotion: PieceType.Rook });
        moves.push({ from: pos, to: { row: captureRow, col: captureCol }, promotion: PieceType.Bishop });
        moves.push({ from: pos, to: { row: captureRow, col: captureCol }, promotion: PieceType.Knight });
      } else {
        moves.push(makeMoveBasic(pos, { row: captureRow, col: captureCol }));
      }
    }

    // En passant
    if (
      enPassantTarget !== null &&
      typeof enPassantTarget === 'object' &&
      captureRow === enPassantTarget.row &&
      captureCol === enPassantTarget.col
    ) {
      moves.push({
        from: pos,
        to: { row: captureRow, col: captureCol },
        isEnPassant: true,
      });
    }
  }

  return moves;
}

function generateRookMoves(state: GameState, pos: Position): Move[] {
  const { board } = state;
  const { row, col } = pos;
  const piece = getPiece(board, row, col);
  if (!piece) return [];
  const color = piece.color;
  const moves: Move[] = [];

  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const target = getPiece(board, r, c);
      if (target === null) {
        moves.push(makeMoveBasic(pos, { row: r, col: c }));
      } else {
        if (isEnemy(target, color)) {
          moves.push(makeMoveBasic(pos, { row: r, col: c }));
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function generateKnightMoves(state: GameState, pos: Position): Move[] {
  const { board } = state;
  const { row, col } = pos;
  const piece = getPiece(board, row, col);
  if (!piece) return [];
  const color = piece.color;
  const moves: Move[] = [];

  const offsets = [
    { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
    { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
    { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
    { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (!inBounds(r, c)) continue;
    const target = getPiece(board, r, c);
    if (target === null || isEnemy(target, color)) {
      moves.push(makeMoveBasic(pos, { row: r, col: c }));
    }
  }

  return moves;
}

function generateBishopMoves(state: GameState, pos: Position): Move[] {
  const { board } = state;
  const { row, col } = pos;
  const piece = getPiece(board, row, col);
  if (!piece) return [];
  const color = piece.color;
  const moves: Move[] = [];

  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const target = getPiece(board, r, c);
      if (target === null) {
        moves.push(makeMoveBasic(pos, { row: r, col: c }));
      } else {
        if (isEnemy(target, color)) {
          moves.push(makeMoveBasic(pos, { row: r, col: c }));
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function generateQueenMoves(state: GameState, pos: Position): Move[] {
  return [
    ...generateRookMoves(state, pos),
    ...generateBishopMoves(state, pos),
  ];
}

function generateKingMoves(state: GameState, pos: Position): Move[] {
  const { board, castlingRights } = state;
  const { row, col } = pos;
  const piece = getPiece(board, row, col);
  if (!piece) return [];
  const color = piece.color;
  const moves: Move[] = [];

  const offsets = [
    { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },                       { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },  { dr: 1, dc: 0 },  { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (!inBounds(r, c)) continue;
    const target = getPiece(board, r, c);
    if (target === null || isEnemy(target, color)) {
      moves.push(makeMoveBasic(pos, { row: r, col: c }));
    }
  }

  // Castling
  // White king starts at row 7, col 4
  // Black king starts at row 0, col 4
  if (color === Color.White && row === 7 && col === 4) {
    // Kingside: squares 5 and 6 must be empty
    if (
      castlingRights.whiteKingside &&
      isEmpty(board, 7, 5) &&
      isEmpty(board, 7, 6)
    ) {
      moves.push({ from: pos, to: { row: 7, col: 6 }, isCastling: true });
    }
    // Queenside: squares 1, 2, 3 must be empty
    if (
      castlingRights.whiteQueenside &&
      isEmpty(board, 7, 1) &&
      isEmpty(board, 7, 2) &&
      isEmpty(board, 7, 3)
    ) {
      moves.push({ from: pos, to: { row: 7, col: 2 }, isCastling: true });
    }
  }

  if (color === Color.Black && row === 0 && col === 4) {
    // Kingside: squares 5 and 6 must be empty
    if (
      castlingRights.blackKingside &&
      isEmpty(board, 0, 5) &&
      isEmpty(board, 0, 6)
    ) {
      moves.push({ from: pos, to: { row: 0, col: 6 }, isCastling: true });
    }
    // Queenside: squares 1, 2, 3 must be empty
    if (
      castlingRights.blackQueenside &&
      isEmpty(board, 0, 1) &&
      isEmpty(board, 0, 2) &&
      isEmpty(board, 0, 3)
    ) {
      moves.push({ from: pos, to: { row: 0, col: 2 }, isCastling: true });
    }
  }

  return moves;
}

export function getPseudoLegalMoves(state: GameState, pos: Position): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a non-null object');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a non-null object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos.row and pos.col must be numbers');
  }
  if (!inBounds(pos.row, pos.col)) {
    throw new Error('Position is out of bounds');
  }

  const { board } = state;
  const { row, col } = pos;
  const piece = getPiece(board, row, col);

  if (piece === null) return [];

  switch (piece.type) {
    case PieceType.Pawn:
      return generatePawnMoves(state, pos);
    case PieceType.Rook:
      return generateRookMoves(state, pos);
    case PieceType.Knight:
      return generateKnightMoves(state, pos);
    case PieceType.Bishop:
      return generateBishopMoves(state, pos);
    case PieceType.Queen:
      return generateQueenMoves(state, pos);
    case PieceType.King:
      return generateKingMoves(state, pos);
    default:
      return [];
  }
}