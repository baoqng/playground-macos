// bloom-deps:
import { Board, Color, GameState, GameStatus, Move, Piece, PieceType, Position } from './types';
import { getPseudoLegalMoves } from './moveGeneration';
import { applyMove } from './moveApplication';

function isValidPosition(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}

function isSquareAttackedByColor(board: Board, pos: Position, attackerColor: Color): boolean {
  const { row, col } = pos;

  // Check pawn attacks
  // CONVENTION: row 0 = Black back rank, row 7 = White back rank
  // White pawns move from row 7 toward row 0 (decreasing row)
  // Black pawns move from row 0 toward row 7 (increasing row)
  if (attackerColor === Color.White) {
    // White pawns attack upward (from higher row to lower row)
    // A white pawn at row+1 attacks diagonally to row (row+1 -> row means pawn is at row+1)
    const pawnRow = row + 1;
    if (pawnRow >= 0 && pawnRow <= 7) {
      for (const dc of [-1, 1]) {
        const pawnCol = col + dc;
        if (pawnCol >= 0 && pawnCol <= 7) {
          const piece = board[pawnRow][pawnCol];
          if (
            piece !== null &&
            piece !== undefined &&
            typeof piece === 'object' &&
            piece.type === PieceType.Pawn &&
            piece.color === Color.White
          ) {
            return true;
          }
        }
      }
    }
  } else {
    // Black pawns attack downward (from lower row to higher row)
    // A black pawn at row-1 attacks diagonally to row
    const pawnRow = row - 1;
    if (pawnRow >= 0 && pawnRow <= 7) {
      for (const dc of [-1, 1]) {
        const pawnCol = col + dc;
        if (pawnCol >= 0 && pawnCol <= 7) {
          const piece = board[pawnRow][pawnCol];
          if (
            piece !== null &&
            piece !== undefined &&
            typeof piece === 'object' &&
            piece.type === PieceType.Pawn &&
            piece.color === Color.Black
          ) {
            return true;
          }
        }
      }
    }
  }

  // Check knight attacks
  const knightOffsets: Array<[number, number]> = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Knight &&
        piece.color === attackerColor
      ) {
        return true;
      }
    }
  }

  // Check rook/queen attacks (straight lines)
  const straightDirs: Array<[number, number]> = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (piece.color === attackerColor) {
          if (piece.type === PieceType.Rook || piece.type === PieceType.Queen) {
            return true;
          }
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop/queen attacks (diagonal lines)
  const diagDirs: Array<[number, number]> = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (piece.color === attackerColor) {
          if (piece.type === PieceType.Bishop || piece.type === PieceType.Queen) {
            return true;
          }
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingOffsets: Array<[number, number]> = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === attackerColor
      ) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color enum value');
  }

  // Find the king's position
  let kingPos: Position | null = null;
  for (let r = 0; r <= 7; r++) {
    for (let c = 0; c <= 7; c++) {
      const piece = board[r][c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === color
      ) {
        kingPos = { row: r, col: c };
        break;
      }
    }
    if (kingPos !== null) break;
  }

  // Per REQUIRED: Return false when king is not found after simulated move
  if (kingPos === null) {
    return false;
  }

  const opponentColor = color === Color.White ? Color.Black : Color.White;
  return isSquareAttackedByColor(board, kingPos, opponentColor);
}

export function getLegalMoves(state: GameState, pos: Position): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a valid GameState object');
  }
  if (typeof pos !== 'object' || pos === null) {
    throw new TypeError('pos must be a valid Position object');
  }
  if (!isValidPosition(pos)) {
    throw new Error('Position is out of bounds');
  }

  const { board, turn } = state;
  const piece = board[pos.row][pos.col];

  // Guard: reject moves where piece color !== currentTurn
  if (
    piece === null ||
    piece === undefined ||
    typeof piece !== 'object' ||
    piece.color !== turn
  ) {
    return [];
  }

  const pseudoMoves = getPseudoLegalMoves(state, pos);
  const legalMoves: Move[] = [];

  for (const move of pseudoMoves) {
    // Additional castling validation: king must not pass through attacked squares
    if (move.isCastling === true) {
      if (!isCastlingMoveLegal(state, move)) {
        continue;
      }
    }

    // Apply the move and check if own king is still in check
    let newState: GameState;
    try {
      newState = applyMove(state, move);
    } catch (err) {
      // Log and rethrow is too noisy for move generation; skip illegal move
      continue;
    }

    if (!isKingInCheck(newState.board, turn)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}

function isCastlingMoveLegal(state: GameState, move: Move): boolean {
  const { board, turn } = state;
  const opponentColor = turn === Color.White ? Color.Black : Color.White;

  const fromCol = move.from.col;
  const toCol = move.to.col;
  const row = move.from.row;

  // Determine direction of castling
  const isKingside = toCol > fromCol;
  const colStep = isKingside ? 1 : -1;

  // King must not be in check currently
  if (isSquareAttackedByColor(board, { row, col: fromCol }, opponentColor)) {
    return false;
  }

  // King must not pass through an attacked square
  let checkCol = fromCol + colStep;
  const endCol = toCol;

  // Check all squares the king passes through (inclusive of destination)
  while (checkCol !== endCol + colStep) {
    if (isSquareAttackedByColor(board, { row, col: checkCol }, opponentColor)) {
      return false;
    }
    if (checkCol === endCol) break;
    checkCol += colStep;
  }

  return true;
}

export function getAllLegalMoves(state: GameState, color: Color): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a valid GameState object');
  }
  if (typeof color !== 'string') {
    throw new TypeError('color must be a valid Color enum value');
  }

  // Temporarily set turn to color so getLegalMoves works correctly
  const stateForColor: GameState = { ...state, turn: color };
  const allMoves: Move[] = [];

  for (let r = 0; r <= 7; r++) {
    for (let c = 0; c <= 7; c++) {
      const piece = stateForColor.board[r][c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.color === color
      ) {
        const moves = getLegalMoves(stateForColor, { row: r, col: c });
        allMoves.push(...moves);
      }
    }
  }

  return allMoves;
}

export function evaluateGameStatus(state: GameState): GameStatus {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a valid GameState object');
  }

  const { turn, board } = state;
  const inCheck = isKingInCheck(board, turn);
  const legalMoves = getAllLegalMoves(state, turn);

  const maxTotal = 1000;
  const total = legalMoves.length;

  if (total <= 0) {
    if (inCheck) {
      return GameStatus.Checkmate;
    } else {
      return GameStatus.Stalemate;
    }
  }

  if (inCheck) {
    return GameStatus.Check;
  }

  return GameStatus.Normal;
}