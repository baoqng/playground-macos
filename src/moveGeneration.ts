import {
  Board,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
  Square,
} from './types';
import { getPieceAt, isInBounds } from './boardUtils';

function makeMove(
  from: Position,
  to: Position,
  piece: Piece,
  moveType: MoveType,
  capturedPiece?: Piece
): Move {
  const move: Move = { from, to, piece, moveType };
  if (capturedPiece !== undefined) {
    move.capturedPiece = capturedPiece;
  }
  return move;
}

function generatePawnMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const isWhite = piece.color === PieceColor.White;
  const direction = isWhite ? -1 : 1;
  const startRow = isWhite ? 6 : 1;
  const promotionRow = isWhite ? 0 : 7;
  const enPassantRow = isWhite ? 3 : 4;
  const singlePushRow = row + direction;
  const singlePushPos: Position = { row: singlePushRow, col };

  if (isInBounds(singlePushPos)) {
    const targetSquare = getPieceAt(board, singlePushPos);
    if (targetSquare === null) {
      if (singlePushRow === promotionRow) {
        for (const pt of [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight]) {
          const m = makeMove(position, singlePushPos, piece, MoveType.Promotion);
          m.promotionPiece = pt;
          moves.push(m);
        }
      } else {
        moves.push(makeMove(position, singlePushPos, piece, MoveType.Normal));
        if (row === startRow) {
          const doublePushPos: Position = { row: row + 2 * direction, col };
          if (isInBounds(doublePushPos)) {
            const doubleTargetSquare = getPieceAt(board, doublePushPos);
            if (doubleTargetSquare === null) {
              moves.push(makeMove(position, doublePushPos, piece, MoveType.Normal));
            }
          }
        }
      }
    }
  }

  for (const captureCol of [col - 1, col + 1]) {
    const capturePos: Position = { row: singlePushRow, col: captureCol };
    if (isInBounds(capturePos)) {
      const captureSquare: Square = getPieceAt(board, capturePos);
      if (captureSquare !== null && captureSquare.color !== piece.color) {
        if (singlePushRow === promotionRow) {
          for (const pt of [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight]) {
            const m = makeMove(position, capturePos, piece, MoveType.PromotionCapture, captureSquare);
            m.promotionPiece = pt;
            moves.push(m);
          }
        } else {
          moves.push(makeMove(position, capturePos, piece, MoveType.Capture, captureSquare));
        }
      }
    }
  }

  if (row === enPassantRow && board.enPassantTarget) {
    const epTarget = board.enPassantTarget;
    if (epTarget.row === singlePushRow && (epTarget.col === col - 1 || epTarget.col === col + 1)) {
      const capturedPawnPos: Position = { row: row, col: epTarget.col };
      const capturedPawn = getPieceAt(board, capturedPawnPos);
      if (capturedPawn !== null && capturedPawn.color !== piece.color && capturedPawn.type === PieceType.Pawn) {
        moves.push(makeMove(position, epTarget, piece, MoveType.EnPassant, capturedPawn));
      }
    }
  }

  return moves;
}

function generateKnightMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const offsets: Array<[number, number]> = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [dr, dc] of offsets) {
    const tp: Position = { row: row + dr, col: col + dc };
    if (!isInBounds(tp)) continue;
    const ts: Square = getPieceAt(board, tp);
    if (ts === null) {
      moves.push(makeMove(position, tp, piece, MoveType.Normal));
    } else if (ts.color !== piece.color) {
      moves.push(makeMove(position, tp, piece, MoveType.Capture, ts));
    }
  }
  return moves;
}

function generateSlidingMoves(board: Board, position: Position, piece: Piece, directions: Array<[number, number]>): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  for (const [dr, dc] of directions) {
    let cr = row + dr;
    let cc = col + dc;
    while (true) {
      const cp: Position = { row: cr, col: cc };
      if (!isInBounds(cp)) break;
      const ts: Square = getPieceAt(board, cp);
      if (ts === null) {
        moves.push(makeMove(position, cp, piece, MoveType.Normal));
      } else if (ts.color !== piece.color) {
        moves.push(makeMove(position, cp, piece, MoveType.Capture, ts));
        break;
      } else {
        break;
      }
      cr += dr;
      cc += dc;
    }
  }
  return moves;
}

function generateBishopMoves(board: Board, position: Position, piece: Piece): Move[] {
  return generateSlidingMoves(board, position, piece, [[-1,-1],[-1,1],[1,-1],[1,1]]);
}

function generateRookMoves(board: Board, position: Position, piece: Piece): Move[] {
  return generateSlidingMoves(board, position, piece, [[-1,0],[1,0],[0,-1],[0,1]]);
}

function generateQueenMoves(board: Board, position: Position, piece: Piece): Move[] {
  return generateSlidingMoves(board, position, piece, [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]);
}

function generateKingMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const offsets: Array<[number, number]> = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  for (const [dr, dc] of offsets) {
    const tp: Position = { row: row + dr, col: col + dc };
    if (!isInBounds(tp)) continue;
    const ts: Square = getPieceAt(board, tp);
    if (ts === null) {
      moves.push(makeMove(position, tp, piece, MoveType.Normal));
    } else if (ts.color !== piece.color) {
      moves.push(makeMove(position, tp, piece, MoveType.Capture, ts));
    }
  }

  const isWhite = piece.color === PieceColor.White;
  const castleRow = isWhite ? 7 : 0;
  if (row === castleRow && col === 4 && board.castlingRights) {
    const rights = isWhite ? board.castlingRights.white : board.castlingRights.black;
    if (rights && rights.kingSide) {
      const f = getPieceAt(board, { row: castleRow, col: 5 });
      const g = getPieceAt(board, { row: castleRow, col: 6 });
      const rook = getPieceAt(board, { row: castleRow, col: 7 });
      if (f === null && g === null && rook !== null && rook.type === PieceType.Rook && rook.color === piece.color) {
        moves.push(makeMove(position, { row: castleRow, col: 6 }, piece, MoveType.Castling));
      }
    }
    if (rights && rights.queenSide) {
      const d = getPieceAt(board, { row: castleRow, col: 3 });
      const c = getPieceAt(board, { row: castleRow, col: 2 });
      const b = getPieceAt(board, { row: castleRow, col: 1 });
      const rook = getPieceAt(board, { row: castleRow, col: 0 });
      if (d === null && c === null && b === null && rook !== null && rook.type === PieceType.Rook && rook.color === piece.color) {
        moves.push(makeMove(position, { row: castleRow, col: 2 }, piece, MoveType.Castling));
      }
    }
  }

  return moves;
}

export function generatePseudoLegalMoves(board: Board, position: Position, piece: Piece): Move[] {
  if (!board || !position || !piece) {
    throw new TypeError('board, position, and piece must all be provided and non-null');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (!isInBounds(position)) {
    throw new Error(`Position (${position.row}, ${position.col}) is out of bounds`);
  }
  if (!piece.type || !piece.color) {
    throw new TypeError('piece must have a valid type and color');
  }

  const boardPiece: Square = getPieceAt(board, position);
  if (boardPiece === null || boardPiece.type !== piece.type || boardPiece.color !== piece.color) {
    throw new Error(
      `Piece mismatch at position (${position.row}, ${position.col}): expected ${piece.color} ${piece.type}`
    );
  }

  switch (piece.type) {
    case PieceType.Pawn:
      return generatePawnMoves(board, position, piece);
    case PieceType.Knight:
      return generateKnightMoves(board, position, piece);
    case PieceType.Bishop:
      return generateBishopMoves(board, position, piece);
    case PieceType.Rook:
      return generateRookMoves(board, position, piece);
    case PieceType.Queen:
      return generateQueenMoves(board, position, piece);
    case PieceType.King:
      return generateKingMoves(board, position, piece);
    default:
      throw new Error(`Unknown piece type: ${(piece as Piece).type}`);
  }
}