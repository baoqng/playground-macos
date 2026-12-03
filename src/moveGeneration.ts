import {
  Board,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
} from './types';
import {
  getPiece,
  isInBounds,
} from './board';

function makeMove(
  from: Position,
  to: Position,
  piece: Piece,
  moveType: MoveType,
  capturedPiece?: Piece | null,
  promotionPiece?: PieceType
): Move {
  const move: Move = { from, to, piece, moveType };
  if (capturedPiece !== undefined) move.capturedPiece = capturedPiece;
  if (promotionPiece !== undefined) move.promotionPiece = promotionPiece;
  return move;
}

export function getMovesForPawn(board: Board, pos: Position, color: PieceColor): Move[] {
  const moves: Move[] = [];
  const piece = getPiece(board, pos);
  if (!piece) return moves;

  // White pawns move in increasing row direction (+1), Black pawns move in decreasing row direction (-1)
  const direction = color === PieceColor.White ? 1 : -1;
  const startRow = color === PieceColor.White ? 1 : 6;
  const promotionRow = color === PieceColor.White ? 7 : 0;

  // One square forward
  const oneForward: Position = { row: pos.row + direction, col: pos.col };
  if (isInBounds(oneForward) && getPiece(board, oneForward) === null) {
    if (oneForward.row === promotionRow) {
      const promotionTypes = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight];
      for (const pt of promotionTypes) {
        moves.push(makeMove(pos, oneForward, piece, MoveType.PawnPromotion, null, pt));
      }
    } else {
      moves.push(makeMove(pos, oneForward, piece, MoveType.Normal));
    }

    // Two squares forward from starting position
    if (pos.row === startRow) {
      const twoForward: Position = { row: pos.row + 2 * direction, col: pos.col };
      if (isInBounds(twoForward) && getPiece(board, twoForward) === null) {
        moves.push(makeMove(pos, twoForward, piece, MoveType.Normal));
      }
    }
  }

  // Diagonal captures
  for (const colOffset of [-1, 1]) {
    const capturePos: Position = { row: pos.row + direction, col: pos.col + colOffset };
    if (!isInBounds(capturePos)) continue;

    const target = getPiece(board, capturePos);
    if (target !== null && target.color !== color) {
      if (capturePos.row === promotionRow) {
        const promotionTypes = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight];
        for (const pt of promotionTypes) {
          moves.push(makeMove(pos, capturePos, piece, MoveType.PawnPromotion, target, pt));
        }
      } else {
        moves.push(makeMove(pos, capturePos, piece, MoveType.Capture, target));
      }
    }
  }

  // En passant
  const epTarget = _enPassantTarget;
  if (epTarget !== null) {
    for (const colOffset of [-1, 1]) {
      const epPos: Position = { row: pos.row + direction, col: pos.col + colOffset };
      if (
        isInBounds(epPos) &&
        epPos.row === epTarget.row &&
        epPos.col === epTarget.col
      ) {
        // The captured pawn is behind the epTarget
        const capturedPawnPos: Position = { row: pos.row, col: epTarget.col };
        const capturedPawn = getPiece(board, capturedPawnPos);
        if (capturedPawn !== null && capturedPawn.color !== color && capturedPawn.type === PieceType.Pawn) {
          moves.push(makeMove(pos, epPos, piece, MoveType.EnPassant, capturedPawn));
        }
      }
    }
  }

  return moves;
}

export function getMovesForRook(board: Board, pos: Position, color: PieceColor): Move[] {
  const moves: Move[] = [];
  const piece = getPiece(board, pos);
  if (!piece) return moves;

  const directions = [
    { row: 1, col: 0 },
    { row: -1, col: 0 },
    { row: 0, col: 1 },
    { row: 0, col: -1 },
  ];

  for (const dir of directions) {
    let current: Position = { row: pos.row + dir.row, col: pos.col + dir.col };
    while (isInBounds(current)) {
      const target = getPiece(board, current);
      if (target === null) {
        moves.push(makeMove(pos, { ...current }, piece, MoveType.Normal));
      } else {
        if (target.color !== color) {
          moves.push(makeMove(pos, { ...current }, piece, MoveType.Capture, target));
        }
        break;
      }
      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  return moves;
}

export function getMovesForBishop(board: Board, pos: Position, color: PieceColor): Move[] {
  const moves: Move[] = [];
  const piece = getPiece(board, pos);
  if (!piece) return moves;

  const directions = [
    { row: 1, col: 1 },
    { row: 1, col: -1 },
    { row: -1, col: 1 },
    { row: -1, col: -1 },
  ];

  for (const dir of directions) {
    let current: Position = { row: pos.row + dir.row, col: pos.col + dir.col };
    while (isInBounds(current)) {
      const target = getPiece(board, current);
      if (target === null) {
        moves.push(makeMove(pos, { ...current }, piece, MoveType.Normal));
      } else {
        if (target.color !== color) {
          moves.push(makeMove(pos, { ...current }, piece, MoveType.Capture, target));
        }
        break;
      }
      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  return moves;
}

export function getMovesForQueen(board: Board, pos: Position, color: PieceColor): Move[] {
  return [
    ...getMovesForRook(board, pos, color),
    ...getMovesForBishop(board, pos, color),
  ];
}

export function getMovesForKnight(board: Board, pos: Position, color: PieceColor): Move[] {
  const moves: Move[] = [];
  const piece = getPiece(board, pos);
  if (!piece) return moves;

  const offsets = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (!isInBounds(target)) continue;
    const targetPiece = getPiece(board, target);
    if (targetPiece === null) {
      moves.push(makeMove(pos, target, piece, MoveType.Normal));
    } else if (targetPiece.color !== color) {
      moves.push(makeMove(pos, target, piece, MoveType.Capture, targetPiece));
    }
  }

  return moves;
}

export function getMovesForKing(board: Board, pos: Position, color: PieceColor): Move[] {
  const moves: Move[] = [];
  const piece = getPiece(board, pos);
  if (!piece) return moves;

  const offsets = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (!isInBounds(target)) continue;
    const targetPiece = getPiece(board, target);
    if (targetPiece === null) {
      moves.push(makeMove(pos, target, piece, MoveType.Normal));
    } else if (targetPiece.color !== color) {
      moves.push(makeMove(pos, target, piece, MoveType.Capture, targetPiece));
    }
  }

  return moves;
}

export function isSquareAttackedBy(board: Board, pos: Position, attackerColor: PieceColor): boolean {
  // Check pawn attacks specially
  // White pawns move in +row direction, so they attack row+1 diagonally.
  // A White pawn at (pos.row - 1, pos.col ± 1) attacks pos.
  // Black pawns move in -row direction, so they attack row-1 diagonally.
  // A Black pawn at (pos.row + 1, pos.col ± 1) attacks pos.
  const pawnDirection = attackerColor === PieceColor.White ? 1 : -1;
  for (const colOffset of [-1, 1]) {
    const pawnPos: Position = { row: pos.row - pawnDirection, col: pos.col + colOffset };
    if (isInBounds(pawnPos)) {
      const p = getPiece(board, pawnPos);
      if (p !== null && p.type === PieceType.Pawn && p.color === attackerColor) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightOffsets = [
    { row: -2, col: -1 }, { row: -2, col: 1 },
    { row: -1, col: -2 }, { row: -1, col: 2 },
    { row: 1, col: -2 },  { row: 1, col: 2 },
    { row: 2, col: -1 },  { row: 2, col: 1 },
  ];
  for (const offset of knightOffsets) {
    const knightPos: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (isInBounds(knightPos)) {
      const p = getPiece(board, knightPos);
      if (p !== null && p.type === PieceType.Knight && p.color === attackerColor) {
        return true;
      }
    }
  }

  // Check rook/queen attacks along ranks and files
  const straightDirs = [
    { row: 1, col: 0 }, { row: -1, col: 0 },
    { row: 0, col: 1 }, { row: 0, col: -1 },
  ];
  for (const dir of straightDirs) {
    let current: Position = { row: pos.row + dir.row, col: pos.col + dir.col };
    while (isInBounds(current)) {
      const p = getPiece(board, current);
      if (p !== null) {
        if (p.color === attackerColor && (p.type === PieceType.Rook || p.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  // Check bishop/queen attacks along diagonals
  const diagDirs = [
    { row: 1, col: 1 }, { row: 1, col: -1 },
    { row: -1, col: 1 }, { row: -1, col: -1 },
  ];
  for (const dir of diagDirs) {
    let current: Position = { row: pos.row + dir.row, col: pos.col + dir.col };
    while (isInBounds(current)) {
      const p = getPiece(board, current);
      if (p !== null) {
        if (p.color === attackerColor && (p.type === PieceType.Bishop || p.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  // Check king attacks
  const kingOffsets = [
    { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
    { row: 0, col: -1 },                        { row: 0, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 0 },   { row: 1, col: 1 },
  ];
  for (const offset of kingOffsets) {
    const kingPos: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (isInBounds(kingPos)) {
      const p = getPiece(board, kingPos);
      if (p !== null && p.type === PieceType.King && p.color === attackerColor) {
        return true;
      }
    }
  }

  return false;
}

// Module-level en passant target — set by callers who have GameState context
let _enPassantTarget: Position | null = null;

export function setEnPassantTarget(target: Position | null): void {
  _enPassantTarget = target;
}

export function getCandidateMoves(board: Board, pos: Position): Move[] {
  const piece = getPiece(board, pos);
  if (piece === null) return [];

  switch (piece.type) {
    case PieceType.Pawn:
      return getMovesForPawn(board, pos, piece.color);
    case PieceType.Rook:
      return getMovesForRook(board, pos, piece.color);
    case PieceType.Bishop:
      return getMovesForBishop(board, pos, piece.color);
    case PieceType.Queen:
      return getMovesForQueen(board, pos, piece.color);
    case PieceType.Knight:
      return getMovesForKnight(board, pos, piece.color);
    case PieceType.King:
      return getMovesForKing(board, pos, piece.color);
    default:
      return [];
  }
}